// This file exports both a hook and a component, which is intentional for context files
import { createContext, useContext, useState, useEffect, useCallback } from "react";
import apiService from "../services/api";
import memoryService from "../services/memory";
import folderService from "../services/folders";
import ragService from "../services/rag";
import userProfileService from "../services/userProfile";

const ChatContext = createContext();

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
};

export const ChatProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(() => {
    // Restore active conversation from localStorage on mount
    try {
      const saved = localStorage.getItem('chatai_active_conversation');
      return saved || null;
    } catch (error) {
      return null;
    }
  });
  const [folders, setFolders] = useState([]);
  const [currentFolderId, setCurrentFolderId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [apiConnected, setApiConnected] = useState(false);
  const [availableModels, setAvailableModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState("gpt-4");
  const [previousModel, setPreviousModel] = useState(null);
  const [conversationsLoaded, setConversationsLoaded] = useState(false);

  // Save active conversation ID to localStorage whenever it changes
  useEffect(() => {
    if (activeConversationId) {
      localStorage.setItem('chatai_active_conversation', activeConversationId);
    } else {
      localStorage.removeItem('chatai_active_conversation');
    }
  }, [activeConversationId]);

  // Load initial data and restore active conversation
  useEffect(() => {
    // First, ensure conversations are loaded from storage
    memoryService.conversations = memoryService.loadConversations();
    
    // Load conversations list
    loadConversations();
    loadFolders();
    checkApiConnection();
    loadModels();
    
    // Then restore folder view and model based on active conversation
    // Use requestAnimationFrame to ensure state updates happen after initial render
    if (activeConversationId) {
      requestAnimationFrame(() => {
        // Reload conversations one more time to be sure
        memoryService.conversations = memoryService.loadConversations();
        const conversation = memoryService.getConversation(activeConversationId);
        if (conversation) {
          // Ensure messages array exists
          if (!conversation.messages) {
            conversation.messages = [];
          }
          setCurrentFolderId(conversation.folderId);
          const conversationModel = conversation.metadata.model || selectedModel;
          if (conversationModel !== selectedModel) {
            // Unload previous model when switching conversations with different models
            if (previousModel && previousModel !== conversationModel) {
              apiService.unloadModel(previousModel).catch(console.error);
            }
            setPreviousModel(selectedModel);
            setSelectedModel(conversationModel);
          }
          // Force a re-render by updating conversations list
          loadConversations();
        } else {
          // Conversation doesn't exist, clear active conversation
          console.warn('Active conversation not found:', activeConversationId);
          setActiveConversationId(null);
          localStorage.removeItem('chatai_active_conversation');
        }
      });
    }
  }, []);

  // Load conversations when folder changes
  useEffect(() => {
    loadConversations();
  }, [currentFolderId]);

  /**
   * Load conversations from memory service
   */
  const loadConversations = useCallback(() => {
    // Ensure conversations are loaded from storage
    memoryService.conversations = memoryService.loadConversations();
    const convs = memoryService.getAllConversations(currentFolderId);
    // Create shallow copies with new message arrays to ensure React detects changes
    const conversationsWithCopies = convs.map(conv => ({
      ...conv,
      messages: conv.messages ? [...conv.messages] : []
    }));
    setConversations(conversationsWithCopies.sort((a, b) => 
      new Date(b.updatedAt) - new Date(a.updatedAt)
    ));
    setConversationsLoaded(true);
  }, [currentFolderId]);

  /**
   * Load folders from folder service
   */
  const loadFolders = useCallback(() => {
    const folderList = folderService.getFolderHierarchy();
    setFolders(folderList);
  }, []);

  /**
   * Check API connection
   */
  const checkApiConnection = useCallback(async () => {
    const connected = await apiService.checkConnection();
    setApiConnected(connected);
  }, []);

  /**
   * Load available models
   */
  const loadModels = useCallback(async () => {
    const models = await apiService.getModels();
    setAvailableModels(models);
    if (models.length > 0 && !models.includes(selectedModel)) {
      // Unload previous model if switching (optional - fails gracefully if not supported)
      if (previousModel && previousModel !== models[0]) {
        apiService.unloadModel(previousModel).catch(() => {
          // Silently fail - model unloading is optional
        });
      }
      setPreviousModel(selectedModel);
      setSelectedModel(models[0]);
    }
  }, [selectedModel, previousModel]);

  /**
   * Switch model and unload previous one to save RAM
   */
  const switchModel = useCallback(async (newModel) => {
    if (newModel === selectedModel) {
      return; // No change needed
    }

    // Unload previous model if it exists and is different
    // This is optional - if the API doesn't support it, it will fail gracefully
    if (previousModel && previousModel !== newModel) {
      console.log(`[CHAT] Attempting to unload previous model: ${previousModel}`);
      // Don't await - let it run in background, don't block model switching
      apiService.unloadModel(previousModel).catch(() => {
        // Silently fail - model unloading is optional
      });
    }

    // Update model state
    setPreviousModel(selectedModel);
    setSelectedModel(newModel);

    // Update active conversation's model if it exists
    if (activeConversationId) {
      const conversation = memoryService.getConversation(activeConversationId);
      if (conversation) {
        memoryService.updateConversationMetadata(activeConversationId, { model: newModel });
        loadConversations();
      }
    }
  }, [selectedModel, previousModel, activeConversationId, loadConversations]);

  /**
   * Create a new conversation
   */
  const createConversation = useCallback(({ title, folderId = null, model = selectedModel }) => {
    const id = memoryService.createConversation({ title, folderId, model });
    loadConversations();
    setActiveConversationId(id);
    return id;
  }, [selectedModel, loadConversations]);

  /**
   * Switch to a conversation
   */
  const switchConversation = useCallback((conversationId) => {
    setActiveConversationId(conversationId);
    // Save to localStorage immediately
    if (conversationId) {
      localStorage.setItem('chatai_active_conversation', conversationId);
    } else {
      localStorage.removeItem('chatai_active_conversation');
    }
    
    const conversation = memoryService.getConversation(conversationId);
    if (conversation) {
      // Update folder view to match conversation's folder
      setCurrentFolderId(conversation.folderId);
      const conversationModel = conversation.metadata.model || selectedModel;
      if (conversationModel !== selectedModel) {
        // Unload previous model when switching conversations with different models
        if (previousModel && previousModel !== conversationModel) {
          apiService.unloadModel(previousModel).catch(console.error);
        }
        setPreviousModel(selectedModel);
        setSelectedModel(conversationModel);
      }
    }
  }, [selectedModel, previousModel]);

  /**
   * Send a message
   */
  const sendMessage = useCallback(async (text, options = {}) => {
    let conversationId = activeConversationId;
    
    if (!conversationId) {
      // Create new conversation if none exists
      conversationId = createConversation({ title: text.slice(0, 50), model: selectedModel });
      setActiveConversationId(conversationId);
    }

    const conversation = memoryService.getConversation(conversationId);
    if (!conversation) return;

    // Add user message with image previews if available
    memoryService.addMessage(conversationId, {
      text,
      sender: 'user',
      metadata: {
        imagePreviews: options.imagePreviews || undefined, // Store image preview URLs
      },
    });

    loadConversations();

    setIsLoading(true);
    setIsStreaming(options.stream || false);

    try {
      // Get conversation history
      const history = memoryService.getHistoryForAPI(conversationId);

      // Get RAG context if enabled
      let ragContext = [];
      if (options.useRAG !== false && conversation.metadata.hasRAG) {
        ragContext = await ragService.getContext(text, 3);
      }

      // Create a placeholder AI message for streaming
      let streamingMessageId = null;
      if (options.stream) {
        streamingMessageId = memoryService.addMessage(conversationId, {
          text: '',
          sender: 'ai',
          metadata: {
            streaming: true,
            ragContext: ragContext.length > 0 ? ragContext : undefined,
          },
        })?.id;
        loadConversations();
      }

      // Get user profile system prompt
      const systemPrompt = userProfileService.getSystemPrompt();

      // Send to API
      let aiResponse = '';
      if (options.stream) {
        // Streaming response
        let accumulatedText = '';
        console.log('[CHAT] Starting streaming request...', {
          message: text,
          historyLength: history.length,
          model: selectedModel,
          streamingMessageId,
          userName: userProfileService.getName()
        });
        
        aiResponse = await apiService.streamChatCompletion(
          {
            message: text,
            history,
            options: {
              model: selectedModel,
              ...options,
            },
            ragContext: ragContext.map(ctx => ctx.content),
            systemPrompt: systemPrompt,
            attachments: options.attachments,
          },
          (chunk) => {
            console.log('[CHAT] Received chunk:', chunk, 'Length:', chunk.length, 'Type:', typeof chunk);
            accumulatedText += chunk;
            console.log('[CHAT] Accumulated text length:', accumulatedText.length);
            
            // Update the streaming message in real-time
            if (streamingMessageId) {
              const conversation = memoryService.getConversation(conversationId);
              if (conversation) {
                const messageIndex = conversation.messages.findIndex(m => m.id === streamingMessageId);
                if (messageIndex !== -1) {
                  console.log('[CHAT] Updating streaming message:', streamingMessageId, 'New text length:', accumulatedText.length);
                  // Create a new message object instead of mutating
                  conversation.messages[messageIndex] = {
                    ...conversation.messages[messageIndex],
                    text: accumulatedText,
                    metadata: {
                      ...conversation.messages[messageIndex].metadata,
                      streaming: true
                    }
                  };
                  // Update the conversation's updatedAt to trigger a re-sort
                  conversation.updatedAt = new Date().toISOString();
                  memoryService.saveConversations();
                  // Force React to re-render by creating a new conversations array
                  loadConversations();
                } else {
                  console.warn('[CHAT] Streaming message not found:', streamingMessageId);
                }
              } else {
                console.warn('[CHAT] Conversation not found:', conversationId);
              }
            }
            // Also call the onChunk callback for component-level updates
            if (options.onChunk) {
              console.log('[CHAT] Calling onChunk callback');
              options.onChunk(chunk);
            }
          }
        );
        
        console.log('[CHAT] Streaming complete. Final response length:', aiResponse.length);
        
        // Finalize the streaming message - remove streaming flag
        if (streamingMessageId) {
          const conversation = memoryService.getConversation(conversationId);
          if (conversation) {
            const messageIndex = conversation.messages.findIndex(m => m.id === streamingMessageId);
            if (messageIndex !== -1) {
              // Create a new message object to ensure React detects the change
              conversation.messages[messageIndex] = {
                ...conversation.messages[messageIndex],
                text: aiResponse,
                metadata: {
                  ...conversation.messages[messageIndex].metadata,
                  streaming: false  // Explicitly set to false to remove the cursor
                }
              };
              // Update the conversation's updatedAt
              conversation.updatedAt = new Date().toISOString();
              memoryService.saveConversations();
              // Force React to re-render
              loadConversations();
            }
          }
        }
      } else {
        // Non-streaming response
        const response = await apiService.chatCompletion({
          message: text,
          history,
          options: {
            model: selectedModel,
            ...options,
          },
          ragContext: ragContext.map(ctx => ctx.content),
          systemPrompt: systemPrompt,
        });
        aiResponse = response.content || response.message || '';
        
        // Add AI response
        memoryService.addMessage(conversationId, {
          text: aiResponse,
          sender: 'ai',
          metadata: {
            ragContext: ragContext.length > 0 ? ragContext : undefined,
          },
        });
      }

      loadConversations();
      return aiResponse;
    } catch (error) {
      console.error('Error sending message:', error);
      // Add error message
      memoryService.addMessage(conversationId, {
        text: `Error: ${error.message}. Please check your API connection.`,
        sender: 'ai',
        metadata: { error: true },
      });
      loadConversations();
      throw error;
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
    }
  }, [activeConversationId, selectedModel, createConversation, loadConversations]);

  /**
   * Delete a conversation
   */
  const deleteConversation = useCallback((conversationId) => {
    memoryService.deleteConversation(conversationId);
    if (activeConversationId === conversationId) {
      setActiveConversationId(null);
    }
    loadConversations();
  }, [activeConversationId, loadConversations]);

  /**
   * Create a folder
   */
  const createFolder = useCallback(({ name, parentId = null }) => {
    const id = folderService.createFolder({ name, parentId });
    loadFolders();
    return id;
  }, [loadFolders]);

  /**
   * Delete a folder
   */
  const deleteFolder = useCallback((folderId) => {
    folderService.deleteFolder(folderId);
    loadFolders();
    if (currentFolderId === folderId) {
      setCurrentFolderId(null);
    }
  }, [currentFolderId, loadFolders]);

  /**
   * Move conversation to folder
   */
  const moveConversationToFolder = useCallback((conversationId, folderId) => {
    memoryService.moveConversation(conversationId, folderId);
    loadConversations();
  }, [loadConversations]);

  /**
   * Get active conversation
   */
  const getActiveConversation = useCallback(() => {
    if (!activeConversationId) return null;
    // Ensure conversations are loaded from storage
    memoryService.conversations = memoryService.loadConversations();
    const conversation = memoryService.getConversation(activeConversationId);
    return conversation;
  }, [activeConversationId]);

  /**
   * Update conversation title
   */
  const updateConversationTitle = useCallback((conversationId, title) => {
    memoryService.updateTitle(conversationId, title);
    loadConversations();
  }, [loadConversations]);

  /**
   * Enable/disable RAG for conversation
   */
  const toggleRAG = useCallback((conversationId, enabled) => {
    memoryService.updateConversationMetadata(conversationId, { hasRAG: enabled });
    loadConversations();
  }, [loadConversations]);

  const value = {
    // State
    conversations,
    activeConversationId,
    folders,
    currentFolderId,
    isLoading,
    isStreaming,
    apiConnected,
    availableModels,
    selectedModel,
    conversationsLoaded, // Expose this to trigger re-renders

    // Actions
    createConversation,
    switchConversation,
    sendMessage,
    deleteConversation,
    createFolder,
    deleteFolder,
    moveConversationToFolder,
    getActiveConversation,
    updateConversationTitle,
    toggleRAG,
    setCurrentFolderId,
    setSelectedModel,
    switchModel,
    checkApiConnection,
    loadModels,

    // Services (for direct access if needed)
    memoryService,
    folderService,
    ragService,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};

