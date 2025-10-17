"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchDocuments = void 0;
const embeddingService_1 = require("../services/embeddingService");
const vectorService_1 = require("../services/vectorService");
const searchDocuments = async (req, res) => {
    try {
        const { query, topK = 5 } = req.body;
        if (!query || query.trim().length === 0) {
            return res.status(400).json({ error: 'Search query is required' });
        }
        console.log(`Searching for: "${query}"`);
        // Generate embedding for the search query
        const queryEmbedding = await (0, embeddingService_1.generateSingleEmbedding)(query);
        // Search for similar chunks
        const results = await (0, vectorService_1.searchSimilarChunks)(queryEmbedding, topK);
        // Format results
        const formattedResults = results.map((match) => ({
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
    }
    catch (error) {
        console.error('Search error:', error);
        res.status(500).json({
            error: 'Failed to search documents',
            details: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};
exports.searchDocuments = searchDocuments;
//# sourceMappingURL=searchController.js.map