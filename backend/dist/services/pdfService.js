"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.extractTextFromPDF = extractTextFromPDF;
const fs_1 = __importDefault(require("fs"));
const pdf = require('pdf-parse');
async function extractTextFromPDF(filePath) {
    try {
        const dataBuffer = fs_1.default.readFileSync(filePath);
        const data = await pdf(dataBuffer);
        return data.text;
    }
    catch (error) {
        console.error('Error extracting text from PDF:', error);
        throw new Error(`Failed to extract text from PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}
//# sourceMappingURL=pdfService.js.map