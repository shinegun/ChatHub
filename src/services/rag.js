/**
 * RAG Service
 * Local Retrieval-Augmented Generation system
 */

const STORAGE_KEY = 'chatai_rag_documents';
const VECTOR_STORAGE_KEY = 'chatai_rag_vectors';

class RAGService {
  constructor() {
    this.documents = this.loadDocuments();
    this.vectors = this.loadVectors();
  }

  /**
   * Load documents from storage
   * @returns {Object} - Documents map
   */
  loadDocuments() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      console.error('Error loading documents:', error);
      return {};
    }
  }

  /**
   * Load vectors from storage
   * @returns {Object} - Vectors map
   */
  loadVectors() {
    try {
      const stored = localStorage.getItem(VECTOR_STORAGE_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      console.error('Error loading vectors:', error);
      return {};
    }
  }

  /**
   * Save documents to storage
   */
  saveDocuments() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.documents));
    } catch (error) {
      console.error('Error saving documents:', error);
    }
  }

  /**
   * Save vectors to storage
   */
  saveVectors() {
    try {
      localStorage.setItem(VECTOR_STORAGE_KEY, JSON.stringify(this.vectors));
    } catch (error) {
      console.error('Error saving vectors:', error);
    }
  }

  /**
   * Simple text chunking
   * @param {string} text - Text to chunk
   * @param {number} chunkSize - Chunk size in characters
   * @param {number} overlap - Overlap between chunks
   * @returns {Array} - Text chunks
   */
  chunkText(text, chunkSize = 1000, overlap = 200) {
    const chunks = [];
    let start = 0;

    while (start < text.length) {
      const end = Math.min(start + chunkSize, text.length);
      const chunk = text.slice(start, end);
      chunks.push(chunk);
      start = end - overlap;
    }

    return chunks;
  }

  /**
   * Simple embedding (for demo - in production, use proper embedding model)
   * This is a placeholder - you'll need to integrate with an embedding API
   * @param {string} text - Text to embed
   * @returns {Promise<Array>} - Embedding vector
   */
  async getEmbedding(text) {
    // TODO: Replace with actual embedding API call
    // For now, return a simple hash-based vector
    const hash = this.simpleHash(text);
    const vector = new Array(384).fill(0).map((_, i) => {
      return Math.sin(hash + i) * 0.1;
    });
    return vector;
  }

  /**
   * Simple hash function for demo
   * @param {string} text - Text to hash
   * @returns {number} - Hash value
   */
  simpleHash(text) {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash;
  }

  /**
   * Calculate cosine similarity
   * @param {Array} vec1 - First vector
   * @param {Array} vec2 - Second vector
   * @returns {number} - Similarity score
   */
  cosineSimilarity(vec1, vec2) {
    if (vec1.length !== vec2.length) return 0;

    let dotProduct = 0;
    let norm1 = 0;
    let norm2 = 0;

    for (let i = 0; i < vec1.length; i++) {
      dotProduct += vec1[i] * vec2[i];
      norm1 += vec1[i] * vec1[i];
      norm2 += vec2[i] * vec2[i];
    }

    return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
  }

  /**
   * Add a document to the RAG system
   * @param {Object} params - Document parameters
   * @returns {Promise<string>} - Document ID
   */
  async addDocument({ name, content, metadata = {} }) {
    const id = `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const chunks = this.chunkText(content);

    const document = {
      id,
      name,
      content,
      chunks: chunks.map((chunk, index) => ({
        id: `${id}_chunk_${index}`,
        text: chunk,
        index,
      })),
      metadata: {
        ...metadata,
        createdAt: new Date().toISOString(),
      },
    };

    // Generate embeddings for chunks
    const vectors = {};
    for (const chunk of document.chunks) {
      const embedding = await this.getEmbedding(chunk.text);
      vectors[chunk.id] = embedding;
    }

    this.documents[id] = document;
    this.vectors[id] = vectors;
    this.saveDocuments();
    this.saveVectors();

    return id;
  }

  /**
   * Search for relevant documents
   * @param {string} query - Search query
   * @param {number} topK - Number of results to return
   * @returns {Promise<Array>} - Relevant document chunks
   */
  async search(query, topK = 5) {
    const queryEmbedding = await this.getEmbedding(query);
    const results = [];

    // Search through all document chunks
    for (const [docId, document] of Object.entries(this.documents)) {
      const docVectors = this.vectors[docId] || {};
      
      for (const chunk of document.chunks) {
        const chunkVector = docVectors[chunk.id];
        if (chunkVector) {
          const similarity = this.cosineSimilarity(queryEmbedding, chunkVector);
          results.push({
            documentId: docId,
            documentName: document.name,
            chunk: chunk.text,
            chunkId: chunk.id,
            similarity,
          });
        }
      }
    }

    // Sort by similarity and return top K
    results.sort((a, b) => b.similarity - a.similarity);
    return results.slice(0, topK);
  }

  /**
   * Get RAG context for a query
   * @param {string} query - User query
   * @param {number} topK - Number of chunks to retrieve
   * @returns {Promise<Array>} - Context chunks
   */
  async getContext(query, topK = 3) {
    const results = await this.search(query, topK);
    return results.map(r => ({
      source: r.documentName,
      content: r.chunk,
      relevance: r.similarity,
    }));
  }

  /**
   * Delete a document
   * @param {string} documentId - Document ID
   */
  deleteDocument(documentId) {
    delete this.documents[documentId];
    delete this.vectors[documentId];
    this.saveDocuments();
    this.saveVectors();
  }

  /**
   * Get all documents
   * @returns {Array} - List of documents
   */
  getAllDocuments() {
    return Object.values(this.documents);
  }
}

export default new RAGService();

