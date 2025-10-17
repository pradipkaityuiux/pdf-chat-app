export interface DocumentChunk {
    id: string;
    documentId: string;
    filename: string;
    chunkIndex: number;
    text: string;
    embedding: number[];
}
export declare function storeInVectorDB(documentId: string, filename: string, chunks: string[], embeddings: number[][]): Promise<void>;
export declare function searchSimilarChunks(queryEmbedding: number[], topK?: number): Promise<any[]>;
//# sourceMappingURL=vectorService.d.ts.map