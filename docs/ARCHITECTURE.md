# ChatHub Architecture Plan

## System Overview
Personal AI interface with:
- Local API integration
- Conversation memory
- Local RAG (Retrieval-Augmented Generation)
- Folder-based chat organization

## Architecture Components

### 1. API Service Layer
- **Location**: `src/services/api.js`
- **Purpose**: Handle all API communication with local backend
- **Features**:
  - Chat completion requests
  - Streaming responses
  - Error handling
  - Connection management

### 2. Chat Context
- **Location**: `src/contexts/ChatContext.jsx`
- **Purpose**: Manage chat state, conversations, folders
- **State**:
  - Active conversation
  - Conversation list
  - Folder structure
  - Current folder
  - Loading states

### 3. Memory System
- **Location**: `src/services/memory.js`
- **Purpose**: Manage conversation history and context
- **Features**:
  - Conversation persistence (localStorage/IndexedDB)
  - Context window management
  - Message history retrieval
  - Conversation metadata

### 4. RAG System
- **Location**: `src/services/rag.js`
- **Purpose**: Local document retrieval and augmentation
- **Features**:
  - Document indexing
  - Vector storage (local)
  - Semantic search
  - Context retrieval
  - Integration with chat API

### 5. Folder Management
- **Location**: `src/services/folders.js`
- **Purpose**: Organize conversations into folders
- **Features**:
  - Create/delete folders
  - Move conversations
  - Folder hierarchy
  - Persistence

### 6. Data Models
```javascript
// Conversation
{
  id: string,
  title: string,
  folderId: string | null,
  messages: Message[],
  createdAt: timestamp,
  updatedAt: timestamp,
  metadata: {
    model: string,
    hasRAG: boolean,
    ragSources: string[]
  }
}

// Message
{
  id: string,
  text: string,
  sender: 'user' | 'ai',
  timestamp: timestamp,
  metadata?: {
    tokens?: number,
    ragContext?: string[]
  }
}

// Folder
{
  id: string,
  name: string,
  parentId: string | null,
  createdAt: timestamp,
  color?: string
}
```

## Implementation Phases

### Phase 1: Planning & Architecture ✅
- System design
- Data models
- Component structure

### Phase 2: API Integration
- API service setup
- Request/response handling
- Error management

### Phase 3: Memory System
- Conversation storage
- Context management
- History retrieval

### Phase 4: RAG System
- Document processing
- Vector storage
- Retrieval pipeline

### Phase 5: Folder Management
- Folder CRUD operations
- UI integration
- Organization logic

### Phase 6: Integration
- Connect all components
- End-to-end flow
- State management

### Phase 7: Testing
- Unit tests
- Integration tests
- User testing

