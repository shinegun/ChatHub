/**
 * Memory Service
 * Manages conversation history and context
 */

const STORAGE_KEY = 'chatai_conversations';
const MAX_CONTEXT_MESSAGES = 50; // Maximum messages to keep in context

class MemoryService {
  constructor() {
    this.conversations = this.loadConversations();
  }

  /**
   * Load all conversations from storage
   * @returns {Object} - Conversations map
   */
  loadConversations() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      console.error('Error loading conversations:', error);
      return {};
    }
  }

  /**
   * Save conversations to storage
   */
  saveConversations() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.conversations));
    } catch (error) {
      console.error('Error saving conversations:', error);
    }
  }

  /**
   * Create a new conversation
   * @param {Object} params - Conversation parameters
   * @returns {string} - Conversation ID
   */
  createConversation({ title = 'New Chat', folderId = null, model = 'gpt-4' }) {
    const id = `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const conversation = {
      id,
      title,
      folderId,
      messages: [], // Always initialize messages array
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      metadata: {
        model,
        hasRAG: false,
        ragSources: [],
      },
    };

    this.conversations[id] = conversation;
    this.saveConversations();
    return id;
  }
  
  /**
   * Ensure conversation has messages array (for backward compatibility)
   */
  ensureMessagesArray(conversationId) {
    const conversation = this.conversations[conversationId];
    if (conversation && !conversation.messages) {
      conversation.messages = [];
      this.saveConversations();
    }
  }

  /**
   * Get a conversation by ID
   * @param {string} conversationId - Conversation ID
   * @returns {Object|null} - Conversation object
   */
  getConversation(conversationId) {
    const conversation = this.conversations[conversationId];
    if (conversation) {
      // Ensure messages array exists (for backward compatibility)
      if (!conversation.messages) {
        conversation.messages = [];
      }
      return conversation;
    }
    return null;
  }

  /**
   * Get all conversations
   * @param {string|null} folderId - Filter by folder ID
   * @returns {Array} - List of conversations
   */
  getAllConversations(folderId = null) {
    const conversations = Object.values(this.conversations);
    if (folderId === null) {
      return conversations.filter(conv => conv.folderId === null);
    }
    return conversations.filter(conv => conv.folderId === folderId);
  }

  /**
   * Add a message to a conversation
   * @param {string} conversationId - Conversation ID
   * @param {Object} message - Message object
   */
  addMessage(conversationId, message) {
    const conversation = this.conversations[conversationId];
    if (!conversation) return;

    const messageObj = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      text: message.text,
      sender: message.sender,
      timestamp: new Date().toISOString(),
      metadata: message.metadata || {},
    };

    // Ensure messages array exists
    if (!conversation.messages) {
      conversation.messages = [];
    }
    
    conversation.messages.push(messageObj);
    conversation.updatedAt = new Date().toISOString();
    
    // Update title if it's the first user message
    if (conversation.messages.length === 1 && message.sender === 'user') {
      conversation.title = message.text.slice(0, 50) + (message.text.length > 50 ? '...' : '');
    }

    this.saveConversations();
    return messageObj;
  }

  /**
   * Get conversation history for API (with context window management)
   * @param {string} conversationId - Conversation ID
   * @param {number} maxMessages - Maximum messages to return
   * @returns {Array} - Formatted message history
   */
  getHistoryForAPI(conversationId, maxMessages = MAX_CONTEXT_MESSAGES) {
    const conversation = this.conversations[conversationId];
    if (!conversation) return [];

    const messages = conversation.messages;
    const recentMessages = messages.slice(-maxMessages);

    return recentMessages.map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'assistant',
      content: msg.text,
    }));
  }

  /**
   * Update conversation metadata
   * @param {string} conversationId - Conversation ID
   * @param {Object} metadata - Metadata to update
   */
  updateConversationMetadata(conversationId, metadata) {
    const conversation = this.conversations[conversationId];
    if (!conversation) return;

    conversation.metadata = { ...conversation.metadata, ...metadata };
    conversation.updatedAt = new Date().toISOString();
    this.saveConversations();
  }

  /**
   * Move conversation to a folder
   * @param {string} conversationId - Conversation ID
   * @param {string|null} folderId - Folder ID (null for root)
   */
  moveConversation(conversationId, folderId) {
    const conversation = this.conversations[conversationId];
    if (!conversation) return;

    conversation.folderId = folderId;
    conversation.updatedAt = new Date().toISOString();
    this.saveConversations();
  }

  /**
   * Delete a conversation
   * @param {string} conversationId - Conversation ID
   */
  deleteConversation(conversationId) {
    delete this.conversations[conversationId];
    this.saveConversations();
  }

  /**
   * Update conversation title
   * @param {string} conversationId - Conversation ID
   * @param {string} title - New title
   */
  updateTitle(conversationId, title) {
    const conversation = this.conversations[conversationId];
    if (!conversation) return;

    conversation.title = title;
    conversation.updatedAt = new Date().toISOString();
    this.saveConversations();
  }
}

export default new MemoryService();

