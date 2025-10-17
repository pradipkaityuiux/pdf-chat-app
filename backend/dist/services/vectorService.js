"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.storeInVectorDB = storeInVectorDB;
exports.searchSimilarChunks = searchSimilarChunks;
const pinecone_1 = require("@pinecone-database/pinecone");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
let pinecone = null;
let index = null;
async function initializePinecone() {
    if (!pinecone) {
        pinecone = new pinecone_1.Pinecone({
            apiKey: process.env.PINECONE_API_KEY || '',
        });
        const indexName = process.env.PINECONE_INDEX || 'pdf-chat-index';
        index = pinecone.index(indexName);
    }
    return { pinecone, index };
}
async function storeInVectorDB(documentId, filename, chunks, embeddings) {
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
    }
    catch (error) {
        console.error('Error storing in vector DB:', error);
        throw new Error(`Failed to store in vector database: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}
async function searchSimilarChunks(queryEmbedding, topK = 5) {
    try {
        await initializePinecone();
        const results = await index.query({
            vector: queryEmbedding,
            topK,
            includeMetadata: true,
        });
        return results.matches || [];
    }
    catch (error) {
        console.error('Error searching vector DB:', error);
        throw new Error(`Failed to search vector database: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}
//# sourceMappingURL=vectorService.js.map