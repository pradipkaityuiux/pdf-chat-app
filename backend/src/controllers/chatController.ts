import { Request, Response } from 'express';
import OpenAI from 'openai';
import { generateSingleEmbedding } from '../services/embeddingService';
import { searchSimilarChunks } from '../services/vectorService';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface ChatRequest extends Request {
  body: {
    message: string;
    conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>;
  };
}

export const chatWithDocuments = async (req: ChatRequest, res: Response) => {
  try {
    const { message, conversationHistory = [] } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message is required' });
    }

    console.log(`Chat message: "${message}"`);

    // Generate embedding for the user's message
    const messageEmbedding = await generateSingleEmbedding(message);

    // Search for relevant document chunks
    const relevantChunks = await searchSimilarChunks(messageEmbedding, 5);
    console.log(`Found ${relevantChunks.length} relevant chunks:`, relevantChunks.map(c => ({
      filename: c.metadata?.filename,
      score: c.score,
      textPreview: c.metadata?.text?.substring(0, 100)
    })));

    // Prepare context from relevant chunks
    const context = relevantChunks
      .map((match: any) => `From "${match.metadata.filename}": ${match.metadata.text}`)
      .join('\n\n');
    
    console.log('Context prepared:', context.length > 0 ? `${context.length} characters` : 'No context found');

    // Prepare messages for ChatGPT
    const systemPrompt = context.length > 0 
      ? `You are a helpful assistant that answers questions based on the provided document context. 
        Use the context below to answer the user's question. If the answer is not found in the context, 
        say so clearly. Always cite which document your information comes from.
        
        Context:
        ${context}`
      : `You are a helpful assistant for a PDF chat application. The user is trying to ask questions about their uploaded PDFs, but no relevant document context was found for this query. 
        Please let them know that you don't have any relevant PDF content to answer their question, and suggest they:
        1. Upload PDF documents first
        2. Make sure their question relates to the content in their uploaded PDFs
        3. Try rephrasing their question if they have already uploaded documents`;
    
    const messages = [
      {
        role: 'system' as const,
        content: systemPrompt
      },
      ...conversationHistory.slice(-5), // Keep last 5 messages for context
      {
        role: 'user' as const,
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
    const sources = relevantChunks.map((match: any) => ({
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

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      error: 'Failed to process chat message',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};