"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatWithDocuments = void 0;
const openai_1 = __importDefault(require("openai"));
const embeddingService_1 = require("../services/embeddingService");
const vectorService_1 = require("../services/vectorService");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const openai = new openai_1.default({
    apiKey: process.env.OPENAI_API_KEY,
});
const chatWithDocuments = async (req, res) => {
    try {
        const { message, conversationHistory = [] } = req.body;
        if (!message || message.trim().length === 0) {
            return res.status(400).json({ error: 'Message is required' });
        }
        console.log(`Chat message: "${message}"`);
        // Generate embedding for the user's message
        const messageEmbedding = await (0, embeddingService_1.generateSingleEmbedding)(message);
        // Search for relevant document chunks
        const relevantChunks = await (0, vectorService_1.searchSimilarChunks)(messageEmbedding, 5);
        // Prepare context from relevant chunks
        const context = relevantChunks
            .map((match) => `From "${match.metadata.filename}": ${match.metadata.text}`)
            .join('\n\n');
        // Prepare messages for ChatGPT
        const messages = [
            {
                role: 'system',
                content: `You are a helpful assistant that answers questions based on the provided document context. 
        Use the context below to answer the user's question. If the answer is not found in the context, 
        say so clearly. Always cite which document your information comes from.
        
        Context:
        ${context}`
            },
            ...conversationHistory.slice(-5), // Keep last 5 messages for context
            {
                role: 'user',
                content: message
            }
        ];
        // Generate response using ChatGPT
        const completion = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages,
            max_tokens: 500,
            temperature: 0.7,
        });
        const assistantMessage = completion.choices[0].message.content;
        // Format sources
        const sources = relevantChunks.map((match) => ({
            filename: match.metadata.filename,
            score: match.score,
            excerpt: match.metadata.text.substring(0, 150) + '...'
        }));
        res.json({
            message: assistantMessage,
            sources,
            conversationHistory: [
                ...conversationHistory,
                { role: 'user', content: message },
                { role: 'assistant', content: assistantMessage }
            ]
        });
    }
    catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({
            error: 'Failed to process chat message',
            details: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};
exports.chatWithDocuments = chatWithDocuments;
//# sourceMappingURL=chatController.js.map