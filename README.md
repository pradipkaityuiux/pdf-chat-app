# PDF Chat Assistant

A web application that allows users to upload PDF documents, processes them using OpenAI text embeddings, stores the results in a vector database, and enables users to query the documents through an intelligent chat interface.

## Features

- **Multi-PDF Upload**: Drag and drop or click to upload multiple PDF files
- **Text Extraction**: Automatically extracts text content from PDFs
- **Vector Embeddings**: Uses OpenAI's text-embedding-3-small model for semantic search
- **Vector Database**: Stores embeddings in Pinecone for fast similarity search
- **Chat Interface**: AI-powered chat using GPT-3.5-turbo with document context
- **Search Functionality**: Direct document search with relevance scoring
- **Source Attribution**: Shows which documents provided information for responses
- **Responsive Design**: Modern UI built with React and Tailwind CSS

## Tech Stack

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **OpenAI** for embeddings and chat completions
- **Pinecone** for vector database
- **pdf-parse** for PDF text extraction
- **Multer** for file uploads

### Frontend
- **React** with TypeScript
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **React Dropzone** for file uploads
- **Axios** for API calls

## Prerequisites

Before running this application, you need:

1. **Node.js** (version 16 or higher)
2. **OpenAI API Key** - Get one from [OpenAI Platform](https://platform.openai.com/)
3. **Pinecone Account** - Sign up at [Pinecone](https://www.pinecone.io/)

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
# Navigate to the project directory
cd pdf-chat-app

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` with your credentials:

```env
# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Pinecone Configuration
PINECONE_API_KEY=your_pinecone_api_key_here
PINECONE_INDEX=pdf-chat-index

# Server Configuration
PORT=3001
```

### 3. Set Up Pinecone Index

1. Log into your Pinecone dashboard
2. Create a new index with these settings:
   - **Index Name**: `pdf-chat-index`
   - **Dimensions**: `1536` (for OpenAI text-embedding-3-small)
   - **Metric**: `cosine`
   - **Environment**: Choose your preferred environment

### 4. Build and Run

#### Development Mode

Terminal 1 - Backend:
```bash
cd backend
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frontend
npm start
```

#### Production Mode

```bash
# Build backend
cd backend
npm run build

# Build frontend
cd frontend
npm run build

# Start backend
cd ../backend
npm start
```

## Usage

1. **Upload PDFs**: Open the application at `http://localhost:3000` and drag/drop or click to upload PDF files
2. **Wait for Processing**: The system will extract text and generate embeddings for each document
3. **Chat with Documents**: Use the chat interface to ask questions about your uploaded documents
4. **Search Documents**: Switch to search mode to find specific information across all documents
5. **View Sources**: See which documents provided information for each response

## API Endpoints

- `POST /api/upload` - Upload and process PDF files
- `POST /api/chat` - Send chat messages and get AI responses
- `POST /api/search` - Search documents by semantic similarity
- `GET /api/health` - Health check endpoint

## Project Structure

```
pdf-chat-app/
├── backend/
│   ├── src/
│   │   ├── controllers/     # API route handlers
│   │   ├── services/        # Business logic
│   │   └── server.ts        # Express server setup
│   ├── uploads/             # Temporary file storage
│   └── dist/                # Compiled TypeScript
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── App.tsx         # Main application
│   │   └── index.tsx       # React entry point
│   └── build/              # Production build
└── README.md
```

## Troubleshooting

### Common Issues

1. **Upload fails**: Check file size (max 10MB) and ensure it's a valid PDF
2. **Chat doesn't respond**: Verify OpenAI API key and check console for errors
3. **Search returns no results**: Ensure documents are properly uploaded and indexed
4. **Connection errors**: Check that backend is running on port 3001

### Performance Tips

- For large PDFs, consider splitting into smaller chunks
- Monitor Pinecone usage to stay within free tier limits
- Use shorter conversation histories for faster responses

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- OpenAI for embeddings and chat completions
- Pinecone for vector database services
- The React and Node.js communities for excellent tooling