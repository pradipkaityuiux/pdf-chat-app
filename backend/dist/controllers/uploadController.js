"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadPDF = void 0;
const fs_1 = __importDefault(require("fs"));
const uuid_1 = require("uuid");
const pdfService_1 = require("../services/pdfService");
const embeddingService_1 = require("../services/embeddingService");
const vectorService_1 = require("../services/vectorService");
const uploadPDF = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ error: 'No PDF files uploaded' });
        }
        const results = [];
        for (const file of req.files) {
            try {
                console.log(`Processing file: ${file.originalname}`);
                // Extract text from PDF
                const text = await (0, pdfService_1.extractTextFromPDF)(file.path);
                if (!text || text.trim().length === 0) {
                    console.warn(`No text extracted from ${file.originalname}`);
                    continue;
                }
                // Split text into chunks for better embedding
                const chunks = splitTextIntoChunks(text, 1000);
                const documentId = (0, uuid_1.v4)();
                // Generate embeddings for each chunk
                const embeddings = await (0, embeddingService_1.generateEmbeddings)(chunks);
                // Store in vector database
                await (0, vectorService_1.storeInVectorDB)(documentId, file.originalname, chunks, embeddings);
                results.push({
                    documentId,
                    filename: file.originalname,
                    chunks: chunks.length,
                    status: 'success'
                });
                // Clean up uploaded file
                fs_1.default.unlinkSync(file.path);
            }
            catch (error) {
                console.error(`Error processing ${file.originalname}:`, error);
                results.push({
                    filename: file.originalname,
                    status: 'error',
                    error: error instanceof Error ? error.message : 'Unknown error'
                });
                // Clean up uploaded file even on error
                if (fs_1.default.existsSync(file.path)) {
                    fs_1.default.unlinkSync(file.path);
                }
            }
        }
        res.json({
            message: 'Files processed',
            results
        });
    }
    catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({
            error: 'Failed to process files',
            details: error instanceof Error ? error.message : 'Unknown error'
        });
    }
};
exports.uploadPDF = uploadPDF;
function splitTextIntoChunks(text, maxChunkSize) {
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const chunks = [];
    let currentChunk = '';
    for (const sentence of sentences) {
        const trimmedSentence = sentence.trim();
        if (currentChunk.length + trimmedSentence.length + 1 <= maxChunkSize) {
            currentChunk += (currentChunk ? '. ' : '') + trimmedSentence;
        }
        else {
            if (currentChunk) {
                chunks.push(currentChunk + '.');
            }
            currentChunk = trimmedSentence;
        }
    }
    if (currentChunk) {
        chunks.push(currentChunk + (currentChunk.endsWith('.') ? '' : '.'));
    }
    return chunks.filter(chunk => chunk.trim().length > 0);
}
//# sourceMappingURL=uploadController.js.map