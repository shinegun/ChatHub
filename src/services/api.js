/**
 * API Service for local AI backend
 * Handles all communication with the local API server
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://192.168.68.80:1234';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

      /**
       * Send a chat completion request (OpenAI-compatible)
       * @param {Object} params - Request parameters
       * @param {string} params.message - User message
       * @param {Array} params.history - Conversation history
       * @param {Object} params.options - Additional options (model, temperature, etc.)
       * @param {Array} params.ragContext - RAG context documents
       * @param {string} params.systemPrompt - System prompt for AI personality/context
       * @returns {Promise<Object>} - API response
       */
      async chatCompletion({ message, history = [], options = {}, ragContext = [], systemPrompt = null, attachments = [] }) {
        try {
          // Build messages array in OpenAI format
          const messages = [];
          
          // Add system prompt first (if provided)
          if (systemPrompt) {
            messages.push({
              role: 'system',
              content: systemPrompt,
            });
          }
          
          // Add history messages (ensure they're in correct format)
          if (Array.isArray(history) && history.length > 0) {
            history.forEach(msg => {
              if (msg.role && msg.content) {
                messages.push({
                  role: msg.role,
                  content: msg.content,
                });
              }
            });
          }
          
          // Add RAG context if provided (append to system prompt or add as separate system message)
          if (ragContext && ragContext.length > 0) {
            const ragContent = `Context from documents:\n${ragContext.join('\n\n')}`;
            if (systemPrompt) {
              // Append to existing system prompt
              const systemIndex = messages.findIndex(m => m.role === 'system');
              if (systemIndex !== -1) {
                messages[systemIndex].content += `\n\n${ragContent}`;
              } else {
                messages.push({
                  role: 'system',
                  content: ragContent,
                });
              }
            } else {
              messages.push({
                role: 'system',
                content: ragContent,
              });
          }
      }
      
      // Add user message (required, but can be empty if attachments are present)
      if (typeof message !== 'string') {
        throw new Error('Message must be a string');
      }
      
      // If no message and no attachments, that's an error
      if (!message.trim() && (!attachments || attachments.length === 0)) {
        throw new Error('Message is required when no attachments are provided');
      }
      
      // Build multimodal content if images are attached
      if (attachments && attachments.length > 0) {
        const content = [];
        
        // Add text if present (or use a default prompt for image-only messages)
        if (message.trim()) {
          content.push({
            type: 'text',
            text: message,
          });
        } else {
          // Default prompt when only images are attached
          content.push({
            type: 'text',
            text: 'Please analyze this image.',
          });
        }
        
        // Add images
        attachments.forEach(attachment => {
          content.push({
            type: 'image_url',
            image_url: {
              url: `data:${attachment.mimeType};base64,${attachment.data}`,
            },
          });
        });
        
        messages.push({
          role: 'user',
          content: content,
        });
      } else {
        // Regular text message
        messages.push({
          role: 'user',
          content: message,
        });
      }

      // Ensure messages array is not empty
      if (messages.length === 0) {
        throw new Error('Messages array cannot be empty');
      }

      const requestBody = {
        model: options.model || 'gpt-4',
        messages: messages,
        temperature: options.temperature || 0.7,
        max_tokens: options.max_tokens || 2000,
      };

      // Add other options (but don't override required fields)
      Object.keys(options).forEach(key => {
        if (!['model', 'messages'].includes(key)) {
          requestBody[key] = options[key];
        }
      });

      const response = await fetch(`${this.baseURL}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        // Check for CORS errors
        if (response.status === 0 || response.type === 'opaque') {
          throw new Error('CORS error: Server is not allowing cross-origin requests. Please enable CORS on your API server.');
        }
        
        const error = await response.json().catch(() => ({ message: 'Unknown error' }));
        throw new Error(error.message || error.error?.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      // Extract content from OpenAI format response
      return {
        content: data.choices?.[0]?.message?.content || data.content || '',
        model: data.model || options.model,
        tokens: data.usage?.total_tokens,
      };
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

      /**
       * Stream chat completion (for real-time responses) - OpenAI-compatible
       * @param {Object} params - Request parameters
       * @param {Function} onChunk - Callback for each chunk
       * @returns {Promise<string>} - Complete response
       */
      async streamChatCompletion({ message, history = [], options = {}, ragContext = [], systemPrompt = null, attachments = [] }, onChunk) {
        try {
          // Build messages array in OpenAI format
          const messages = [];
          
          // Add system prompt first (if provided)
          if (systemPrompt) {
            messages.push({
              role: 'system',
              content: systemPrompt,
            });
          }
          
          // Add history messages (ensure they're in correct format)
          if (Array.isArray(history) && history.length > 0) {
            history.forEach(msg => {
              if (msg.role && msg.content) {
                messages.push({
                  role: msg.role,
                  content: msg.content,
                });
              }
            });
          }
          
          // Add RAG context if provided (append to system prompt or add as separate system message)
          if (ragContext && ragContext.length > 0) {
            const ragContent = `Context from documents:\n${ragContext.join('\n\n')}`;
            if (systemPrompt) {
              // Append to existing system prompt
              const systemIndex = messages.findIndex(m => m.role === 'system');
              if (systemIndex !== -1) {
                messages[systemIndex].content += `\n\n${ragContent}`;
              } else {
                messages.push({
                  role: 'system',
                  content: ragContent,
                });
              }
            } else {
              messages.push({
                role: 'system',
                content: ragContent,
              });
          }
      }
      
      // Add user message (required, but can be empty if attachments are present)
      if (typeof message !== 'string') {
        throw new Error('Message must be a string');
      }
      
      // If no message and no attachments, that's an error
      if (!message.trim() && (!attachments || attachments.length === 0)) {
        throw new Error('Message is required when no attachments are provided');
      }
      
      // Build multimodal content if images are attached
      if (attachments && attachments.length > 0) {
        const content = [];
        
        // Add text if present (or use a default prompt for image-only messages)
        if (message.trim()) {
          content.push({
            type: 'text',
            text: message,
          });
        } else {
          // Default prompt when only images are attached
          content.push({
            type: 'text',
            text: 'Please analyze this image.',
          });
        }
        
        // Add images
        attachments.forEach(attachment => {
          content.push({
            type: 'image_url',
            image_url: {
              url: `data:${attachment.mimeType};base64,${attachment.data}`,
            },
          });
        });
        
        messages.push({
          role: 'user',
          content: content,
        });
      } else {
        // Regular text message
        messages.push({
          role: 'user',
          content: message,
        });
      }

      // Ensure messages array is not empty
      if (messages.length === 0) {
        throw new Error('Messages array cannot be empty');
      }

      const requestBody = {
        model: options.model || 'gpt-4',
        messages: messages,
        temperature: options.temperature || 0.7,
        max_tokens: options.max_tokens || 2000,
        stream: true,
      };

      // Add other options (but don't override required fields)
      Object.keys(options).forEach(key => {
        if (!['model', 'messages', 'stream'].includes(key)) {
          requestBody[key] = options[key];
        }
      });

      const response = await fetch(`${this.baseURL}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        // Check for CORS errors
        if (response.status === 0 || response.type === 'opaque') {
          throw new Error('CORS error: Server is not allowing cross-origin requests. Please enable CORS on your API server.');
        }
        
        const error = await response.json().catch(() => ({ message: 'Unknown error' }));
        throw new Error(error.message || error.error?.message || `HTTP error! status: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullResponse = '';
      let buffer = '';
      let chunkCount = 0;

      console.log('[STREAM] Starting to read stream...');

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          console.log('[STREAM] Stream ended. Total chunks processed:', chunkCount, 'Full response length:', fullResponse.length);
          break;
        }

        const decoded = decoder.decode(value, { stream: true });
        buffer += decoded;
        const lines = buffer.split('\n');
        
        // Keep the last incomplete line in buffer
        buffer = lines.pop() || '';

        console.log('[STREAM] Received raw chunk, lines:', lines.length, 'Buffer length:', buffer.length);

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (!trimmedLine) continue;

          console.log('[STREAM] Processing line:', trimmedLine.substring(0, 100));

          if (trimmedLine.startsWith('data: ')) {
            const data = trimmedLine.slice(6);
            if (data === '[DONE]') {
              console.log('[STREAM] Received [DONE] signal');
              return fullResponse;
            }
            try {
              const parsed = JSON.parse(data);
              chunkCount++;
              console.log(`[STREAM] Chunk ${chunkCount} parsed:`, {
                object: parsed.object,
                hasChoices: !!parsed.choices,
                choicesLength: parsed.choices?.length,
                firstChoice: parsed.choices?.[0] ? {
                  hasDelta: !!parsed.choices[0].delta,
                  deltaKeys: parsed.choices[0].delta ? Object.keys(parsed.choices[0].delta) : [],
                  deltaContent: parsed.choices[0].delta?.content,
                  hasMessage: !!parsed.choices[0].message,
                  messageContent: parsed.choices[0].message?.content
                } : null
              });
              
              // Check if this is a completion chunk
              if (parsed.object === 'chat.completion.chunk' && parsed.choices) {
                const choice = parsed.choices[0];
                if (choice) {
                  // Try to get content from delta
                  const delta = choice.delta;
                  if (delta && delta.content !== undefined) {
                    const content = delta.content;
                    console.log('[STREAM] Found delta.content:', content, 'Type:', typeof content, 'Length:', content?.length);
                    if (typeof content === 'string' && content.length > 0) {
                      fullResponse += content;
                      console.log('[STREAM] Calling onChunk with:', content);
                      onChunk?.(content);
                    } else if (content === '') {
                      console.log('[STREAM] Empty content in delta, skipping');
                    }
                  } else if (choice.message && choice.message.content) {
                    // Some formats have content in message
                    const content = choice.message.content;
                    console.log('[STREAM] Found message.content:', content);
                    if (typeof content === 'string' && content.length > 0) {
                      fullResponse += content;
                      onChunk?.(content);
                    }
                  } else {
                    console.log('[STREAM] No content found in chunk. Delta:', delta, 'Message:', choice.message);
                  }
                }
              } else {
                // Try fallback formats
                const delta = 
                  parsed.choices?.[0]?.delta?.content ||
                  parsed.choices?.[0]?.message?.content ||
                  parsed.content ||
                  parsed.text ||
                  '';
                
                console.log('[STREAM] Fallback format, delta:', delta);
                if (delta && typeof delta === 'string' && delta.length > 0) {
                  fullResponse += delta;
                  onChunk?.(delta);
                }
              }
            } catch (e) {
              // Log parsing errors for debugging
              console.error('[STREAM] Failed to parse streaming chunk:', data, 'Error:', e);
            }
          } else if (trimmedLine.startsWith('{')) {
            // Some servers send JSON directly without 'data: ' prefix
            try {
              const parsed = JSON.parse(trimmedLine);
              chunkCount++;
              console.log(`[STREAM] Direct JSON chunk ${chunkCount}:`, parsed);
              
              // Check if this is a completion chunk
              if (parsed.object === 'chat.completion.chunk' && parsed.choices) {
                const choice = parsed.choices[0];
                if (choice && choice.delta && choice.delta.content !== undefined) {
                  const content = choice.delta.content;
                  console.log('[STREAM] Direct JSON - Found content:', content);
                  if (typeof content === 'string' && content.length > 0) {
                    fullResponse += content;
                    onChunk?.(content);
                  }
                }
              } else {
                // Try fallback formats
                const delta = 
                  parsed.choices?.[0]?.delta?.content ||
                  parsed.choices?.[0]?.message?.content ||
                  parsed.content ||
                  parsed.text ||
                  '';
                
                if (delta && typeof delta === 'string' && delta.length > 0) {
                  fullResponse += delta;
                  onChunk?.(delta);
                }
              }
            } catch (e) {
              console.error('[STREAM] Failed to parse direct JSON:', trimmedLine, 'Error:', e);
            }
          } else {
            console.log('[STREAM] Line does not match expected format:', trimmedLine.substring(0, 50));
          }
        }
      }

      // Decode any remaining buffer
      if (buffer) {
        console.log('[STREAM] Processing remaining buffer:', buffer);
        buffer += decoder.decode();
      }

      console.log('[STREAM] Final fullResponse length:', fullResponse.length, 'Content preview:', fullResponse.substring(0, 100));
      return fullResponse;
    } catch (error) {
      console.error('Stream API Error:', error);
      throw error;
    }
  }

  /**
   * Check API connection (using /v1/models as health check)
   * @returns {Promise<boolean>} - Connection status
   */
  async checkConnection() {
    try {
      const response = await fetch(`${this.baseURL}/v1/models`, {
        method: 'GET',
      });
      // Check for CORS errors
      if (response.status === 0 || response.type === 'opaque') {
        console.warn('CORS error: Server is not allowing cross-origin requests');
        return false;
      }
      return response.ok;
    } catch (error) {
      console.warn('Connection check failed:', error.message);
      return false;
    }
  }

  /**
   * Get available models (OpenAI-compatible)
   * @returns {Promise<Array>} - List of available model names
   */
  async getModels() {
    try {
      const response = await fetch(`${this.baseURL}/v1/models`, {
        method: 'GET',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      // Extract model names from OpenAI format response
      if (Array.isArray(data.data)) {
        return data.data.map(model => model.id || model.name || model);
      }
      // If it's already an array of strings
      if (Array.isArray(data)) {
        return data;
      }
      return [];
    } catch (error) {
      console.error('Get Models Error:', error);
      return [];
    }
  }

  /**
   * Unload/eject a model from memory to save RAM
   * @param {string} modelName - Name of the model to unload
   * @returns {Promise<boolean>} - Success status
   */
  async unloadModel(modelName) {
    if (!modelName) {
      return false;
    }

    try {
      // Try common unload endpoints
      const endpoints = [
        { url: `${this.baseURL}/v1/models/unload`, method: 'POST', body: { model: modelName } },
        { url: `${this.baseURL}/api/unload`, method: 'POST', body: { model: modelName } },
        { url: `${this.baseURL}/v1/models/${encodeURIComponent(modelName)}`, method: 'DELETE' },
        { url: `${this.baseURL}/api/v1/models/unload`, method: 'POST', body: { model: modelName } },
      ];

      for (const endpoint of endpoints) {
        try {
          const options = {
            method: endpoint.method,
            headers: {
              'Content-Type': 'application/json',
            },
          };

          if (endpoint.body) {
            options.body = JSON.stringify(endpoint.body);
          }

          const response = await fetch(endpoint.url, options);
          
          // Check if the response indicates the endpoint exists and worked
          // Some APIs return 200 even for unsupported endpoints, so check response body or status
          if (response.ok) {
            const responseText = await response.text();
            // If the response contains error messages about unsupported endpoints, skip
            if (responseText.includes('Unexpected endpoint') || 
                responseText.includes('not found') || 
                responseText.includes('not supported')) {
              continue; // Try next endpoint
            }
            console.log(`[API] Successfully unloaded model: ${modelName} via ${endpoint.url}`);
            return true;
          }
        } catch (error) {
          // Try next endpoint silently
          continue;
        }
      }

      // If no endpoint worked, silently fail (this is optional functionality)
      console.log(`[API] Model unloading not supported by API - continuing without unloading ${modelName}`);
      return false;
    } catch (error) {
      // Silently fail - model unloading is optional
      console.log(`[API] Model unloading failed (optional feature): ${error.message}`);
      return false;
    }
  }
}

export default new ApiService();

