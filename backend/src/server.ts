import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

import { uploadPDF } from './controllers/uploadController';
import { searchDocuments } from './controllers/searchController';
import { chatWithDocuments } from './controllers/chatController';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(null, false);
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Routes
app.post('/api/upload', upload.array('pdfs', 10), uploadPDF as any);
app.post('/api/search', searchDocuments);
app.post('/api/chat', chatWithDocuments);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Debug endpoint (remove in production)
app.get('/api/debug', (req, res) => {
  res.json({ 
    openai_key_exists: !!process.env.OPENAI_API_KEY,
    openai_key_prefix: process.env.OPENAI_API_KEY?.substring(0, 10) || 'undefined',
    pinecone_key_exists: !!process.env.PINECONE_API_KEY,
    port: process.env.PORT
  });
});

// Pinecone stats endpoint
app.get('/api/pinecone-stats', async (req, res) => {
  try {
    const { Pinecone } = require('@pinecone-database/pinecone');
    const pinecone = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY || '',
    });
    
    const indexName = process.env.PINECONE_INDEX || 'pdf-chat-index';
    const index = pinecone.index(indexName);
    
    const stats = await index.describeIndexStats();
    res.json({ indexName, stats });
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to get Pinecone stats',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Test pdf-parse
app.get('/api/test-pdf', (req, res) => {
  try {
    const pdfParse = require('pdf-parse');
    res.json({ 
      pdfParseType: typeof pdfParse,
      pdfParseExists: !!pdfParse,
      message: 'pdf-parse module loaded successfully'
    });
  } catch (error) {
    res.status(500).json({ 
      error: 'Failed to load pdf-parse',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

export default app;