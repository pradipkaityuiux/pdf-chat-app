import { Pinecone } from '@pinecone-database/pinecone';
import dotenv from 'dotenv';

dotenv.config();

let pinecone: Pinecone | null = null;
let index: any = null;

async function initializePinecone() {
  if (!pinecone) {
    pinecone = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY || '',
    });
    
    const indexName = process.env.PINECONE_INDEX || 'pdf-chat-index';
    index = pinecone.index(indexName);
  }
  return { pinecone, index };
}

export interface DocumentChunk {
  id: string;
  documentId: string;
  filename: string;
  chunkIndex: number;
  text: string;
  embedding: number[];
}

export async function storeInVectorDB(
  documentId: string,
  filename: string,
  chunks: string[],
  embeddings: number[][]
): Promise<void> {
  try {
    await initializePinecone();
    
    const vectors = chunks.map((chunk, index) => ({
      id: `${documentId}-chunk-${index}`,
      values: embeddings[index],
      metadata: {
        documentId,
        filename,
        chunkIndex: index,
        text: chunk,
      },
    }));

    await index.upsert(vectors);
    console.log(`Stored ${vectors.length} chunks for document ${filename}`);
  } catch (error) {
    console.error('Error storing in vector DB:', error);
    throw new Error(`Failed to store in vector database: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function searchSimilarChunks(
  queryEmbedding: number[],
  topK: number = 5
): Promise<any[]> {
  try {
    await initializePinecone();
    
    const results = await index.query({
      vector: queryEmbedding,
      topK,
      includeMetadata: true,
    });

    return results.matches || [];
  } catch (error) {
    console.error('Error searching vector DB:', error);
    throw new Error(`Failed to search vector database: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}