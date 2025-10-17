"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateEmbeddings = generateEmbeddings;
exports.generateSingleEmbedding = generateSingleEmbedding;
const openai_1 = __importDefault(require("openai"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const openai = new openai_1.default({
    apiKey: process.env.OPENAI_API_KEY,
});
async function generateEmbeddings(texts) {
    try {
        const embeddings = [];
        // Process in batches to avoid rate limits
        const batchSize = 10;
        for (let i = 0; i < texts.length; i += batchSize) {
            const batch = texts.slice(i, i + batchSize);
            const response = await openai.embeddings.create({
                model: 'text-embedding-3-small',
                input: batch,
            });
            const batchEmbeddings = response.data.map(item => item.embedding);
            embeddings.push(...batchEmbeddings);
        }
        return embeddings;
    }
    catch (error) {
        console.error('Error generating embeddings:', error);
        throw new Error(`Failed to generate embeddings: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}
async function generateSingleEmbedding(text) {
    try {
        const response = await openai.embeddings.create({
            model: 'text-embedding-3-small',
            input: text,
        });
        return response.data[0].embedding;
    }
    catch (error) {
        console.error('Error generating single embedding:', error);
        throw new Error(`Failed to generate embedding: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}
//# sourceMappingURL=embeddingService.js.map