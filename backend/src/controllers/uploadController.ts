import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { extractTextFromPDF } from '../services/pdfService';
import { generateEmbeddings } from '../services/embeddingService';
import { storeInVectorDB } from '../services/vectorService';

interface MulterFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  destination: string;
  filename: string;
  path: string;
  size: number;
}

interface UploadRequest extends Request {
  files?: any[];
}

export const uploadPDF = async (req: UploadRequest, res: Response) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No PDF files uploaded' });
    }

    const results = [];

    for (const file of req.files) {
      try {
        console.log(`Processing file: ${file.originalname}`);
        
        // Extract text from PDF
        const text = await extractTextFromPDF(file.path);
        
        if (!text || text.trim().length === 0) {
          console.warn(`No text extracted from ${file.originalname}`);
          continue;
        }

        // Split text into chunks for better embedding
        const chunks = splitTextIntoChunks(text, 1000);
        const documentId = uuidv4();

        // Generate embeddings for each chunk
        const embeddings = await generateEmbeddings(chunks);

        // Store in vector database
        await storeInVectorDB(documentId, file.originalname, chunks, embeddings);

        results.push({
          documentId,
          filename: file.originalname,
          chunks: chunks.length,
          status: 'success'
        });

        // Clean up uploaded file
        fs.unlinkSync(file.path);

      } catch (error) {
        console.error(`Error processing ${file.originalname}:`, error);
        results.push({
          filename: file.originalname,
          status: 'error',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
        
        // Clean up uploaded file even on error
        if (fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      }
    }

    res.json({
      message: 'Files processed',
      results
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ 
      error: 'Failed to process files', 
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

function splitTextIntoChunks(text: string, maxChunkSize: number): string[] {
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const chunks: string[] = [];
  let currentChunk = '';

  for (const sentence of sentences) {
    const trimmedSentence = sentence.trim();
    if (currentChunk.length + trimmedSentence.length + 1 <= maxChunkSize) {
      currentChunk += (currentChunk ? '. ' : '') + trimmedSentence;
    } else {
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