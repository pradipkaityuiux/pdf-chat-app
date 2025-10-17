import { Request, Response } from 'express';
import { generateSingleEmbedding } from '../services/embeddingService';
import { searchSimilarChunks } from '../services/vectorService';

interface SearchRequest extends Request {
  body: {
    query: string;
    topK?: number;
  };
}

export const searchDocuments = async (req: SearchRequest, res: Response) => {
  try {
    const { query, topK = 5 } = req.body;

    if (!query || query.trim().length === 0) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    console.log(`Searching for: "${query}"`);

    // Generate embedding for the search query
    const queryEmbedding = await generateSingleEmbedding(query);

    // Search for similar chunks
    const results = await searchSimilarChunks(queryEmbedding, topK);

    // Format results
    const formattedResults = results.map((match: any) => ({
      score: match.score,
      documentId: match.metadata.documentId,
      filename: match.metadata.filename,
      chunkIndex: match.metadata.chunkIndex,
      text: match.metadata.text,
    }));

    res.json({
      query,
      results: formattedResults,
      total: formattedResults.length,
    });

  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      error: 'Failed to search documents',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};