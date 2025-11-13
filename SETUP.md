# ChatAI Setup Guide

## Overview
ChatAI is a personal AI interface with local API integration, conversation memory, RAG capabilities, and folder organization.

## Prerequisites
- Node.js 18+ installed
- Local AI API server running (see API Requirements below)

## Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure API URL**
   - Copy `.env.example` to `.env`
   - Update `VITE_API_URL` with your local API server URL
   ```env
   VITE_API_URL=http://localhost:8000
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

## API Requirements

Your local API server should implement the following endpoints:

### 1. Health Check
```
GET /api/health
Returns: 200 OK if server is running
```

### 2. Get Available Models
```
GET /api/models
Returns: JSON array of model names
Example: ["gpt-4", "gpt-3.5-turbo", "claude-3"]
```

### 3. Chat Completion
```
POST /api/chat
Body: {
  "message": "user message",
  "history": [
    {"role": "user", "content": "..."},
    {"role": "assistant", "content": "..."}
  ],
  "options": {
    "model": "gpt-4",
    "temperature": 0.7,
    "max_tokens": 2000
  },
  "rag_context": ["context chunk 1", "context chunk 2"]
}
Returns: {
  "content": "AI response text",
  "model": "gpt-4",
  "tokens": 150
}
```

### 4. Stream Chat Completion (Optional)
```
POST /api/chat/stream
Body: Same as /api/chat
Returns: Server-Sent Events (SSE) stream
Format: data: {"content": "chunk"}
```

## Features

### 1. Conversation Memory
- All conversations are stored in localStorage
- Context window management (last 50 messages)
- Automatic conversation titles

### 2. Folder Management
- Create folders to organize conversations
- Move conversations between folders
- Hierarchical folder structure

### 3. Local RAG
- Document indexing and storage
- Semantic search
- Context retrieval for enhanced responses

### 4. Model Selection
- Switch between available models
- Model-specific conversation settings
- Connection status indicator

## Testing

1. **Test API Connection**
   - Check connection status in header
   - Should show "● Connected" when API is available

2. **Test Chat**
   - Create a new conversation
   - Send a message
   - Verify AI response appears

3. **Test Memory**
   - Send multiple messages
   - Refresh page
   - Verify conversation persists

4. **Test Folders**
   - Create a new folder
   - Create conversation in folder
   - Verify organization

5. **Test RAG**
   - Add documents to RAG system
   - Enable RAG for conversation
   - Verify context is used in responses

## Troubleshooting

### API Not Connecting
- Verify API server is running
- Check `VITE_API_URL` in `.env`
- Check browser console for CORS errors
- Ensure API server allows requests from frontend origin

### Conversations Not Saving
- Check browser localStorage is enabled
- Check browser console for errors
- Verify sufficient storage space

### RAG Not Working
- Ensure documents are added to RAG system
- Check RAG is enabled for conversation
- Verify embedding generation is working

