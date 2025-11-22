import { useState, useRef, useEffect } from "react";
import { useSettings } from "../contexts/SettingsContext";
import { useChat } from "../contexts/ChatContext";
import { getIconButtonClasses } from "../utils/buttonStyles";

const MessageInput = () => {
  const { settings } = useSettings();
  const { sendMessage, isLoading, isStreaming, activeConversationId, createConversation, selectedModel } = useChat();
  const [inputValue, setInputValue] = useState("");
  const [streamingText, setStreamingText] = useState("");
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [isExtractingText, setIsExtractingText] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [imagePreviews, setImagePreviews] = useState({}); // Store image preview URLs
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputValue(prev => prev + (prev ? ' ' : '') + transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // Check if current model supports images directly
  const supportsImages = selectedModel && !selectedModel.toLowerCase().includes('gpt-oss');
  
  // Debug: Log model support status
  useEffect(() => {
    console.log('[MessageInput] Selected model:', selectedModel, 'Supports images:', supportsImages);
  }, [selectedModel, supportsImages]);

  // Handle file attachment
  const handleAttachClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Filter out images if model doesn't support them
    if (!supportsImages) {
      const imageFiles = files.filter(f => f.type.startsWith('image/'));
      const nonImageFiles = files.filter(f => !f.type.startsWith('image/'));
      
      if (imageFiles.length > 0) {
        // Show error and only add non-image files
        setErrorMessage('Images are not supported by this model. Please use text-based documents (.txt files) instead.');
        setTimeout(() => setErrorMessage(null), 5000);
        setAttachedFiles(prev => [...prev, ...nonImageFiles]);
      } else {
        setAttachedFiles(prev => [...prev, ...files]);
      }
    } else {
      setAttachedFiles(prev => [...prev, ...files]);
      
      // Create preview URLs for images
      files.forEach(file => {
        if (file.type.startsWith('image/')) {
          const reader = new FileReader();
          reader.onload = (e) => {
            setImagePreviews(prev => ({
              ...prev,
              [file.name]: e.target.result
            }));
          };
          reader.readAsDataURL(file);
        }
      });
    }
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Handle paste event to capture images from clipboard
  const handlePaste = async (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    // Check if any pasted item is an image
    let hasImage = false;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type && item.type.indexOf('image') !== -1) {
        hasImage = true;
        break;
      }
    }

    if (hasImage) {
      // If model doesn't support images, show error and prevent paste
      if (!supportsImages) {
        e.preventDefault(); // Prevent pasting the image
        e.stopPropagation(); // Stop event from bubbling
        console.log('[MessageInput] Image paste blocked for non-vision model:', selectedModel);
        setErrorMessage('Images are not supported by this model. Please use text-based documents (.txt files) instead.');
        setTimeout(() => setErrorMessage(null), 5000);
        return;
      }

      // If model supports images, handle the image paste
      e.preventDefault(); // Prevent pasting the image data into the textarea
      e.stopPropagation(); // Stop event from bubbling
      
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        
        // Check if the pasted item is an image
        if (item.type && item.type.indexOf('image') !== -1) {
          const blob = item.getAsFile();
          if (blob) {
            // Create a File object from the blob with a timestamp name
            const fileExtension = blob.type.split('/')[1] || 'png';
            const fileName = `pasted-image-${Date.now()}.${fileExtension}`;
            const file = new File([blob], fileName, { type: blob.type });
            
            // Add to attached files
            setAttachedFiles(prev => [...prev, file]);
            
            // Create preview URL for pasted image
            const reader = new FileReader();
            reader.onload = (e) => {
              setImagePreviews(prev => ({
                ...prev,
                [file.name]: e.target.result
              }));
            };
            reader.readAsDataURL(blob);
          }
        }
      }
    }
    // If no image, let normal paste behavior happen for text
  };

  const handleRemoveFile = (index) => {
    const fileToRemove = attachedFiles[index];
    setAttachedFiles(prev => prev.filter((_, i) => i !== index));
    // Clean up preview URL if it's an image
    if (fileToRemove && fileToRemove.type.startsWith('image/')) {
      setImagePreviews(prev => {
        const newPreviews = { ...prev };
        delete newPreviews[fileToRemove.name];
        return newPreviews;
      });
    }
  };

  // Handle voice recording
  const handleVoiceClick = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  // Convert file to base64
  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = reader.result.split(',')[1]; // Remove data:image/...;base64, prefix
        resolve({
          data: base64String,
          mimeType: file.type,
          name: file.name,
        });
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // Extract text from text-based documents (PDF, TXT, DOC, etc.)
  const extractTextFromDocument = async (file) => {
    try {
      // Handle text files
      if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        const text = await file.text();
        return text;
      }
      
      // Handle PDF files (basic extraction - for full PDF support, you'd need a library like pdf.js)
      if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        // Note: Full PDF parsing requires pdf.js library
        // For now, we'll show a message that PDFs need to be converted to text first
        throw new Error('PDF files require additional processing. Please convert to text first or use a PDF text extraction library.');
      }
      
      // Handle other document types
      if (file.type.includes('document') || file.name.match(/\.(doc|docx)$/i)) {
        throw new Error('Word documents require additional processing. Please convert to text first.');
      }
      
      // Try to read as text for other file types
      try {
        const text = await file.text();
        return text;
      } catch (error) {
        throw new Error(`Cannot extract text from ${file.name}. Supported formats: .txt files.`);
      }
    } catch (error) {
      console.error('Document extraction error:', error);
      throw error;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if ((inputValue.trim() || attachedFiles.length > 0) && !isLoading) {
      const messageText = inputValue;
      const files = [...attachedFiles];
      const imagePreviewsToSave = { ...imagePreviews }; // Save previews before clearing
      setInputValue("");
      setStreamingText("");
      setAttachedFiles([]);
      setImagePreviews({}); // Clear previews

      let conversationId = activeConversationId;
      
      // Create conversation if none exists
      if (!conversationId) {
        conversationId = createConversation({ title: messageText.slice(0, 50) || 'New Chat' });
      }

      try {
        // Separate images and documents
        const imageFiles = files.filter(f => f.type.startsWith('image/'));
        const documentFiles = files.filter(f => 
          !f.type.startsWith('image/') && 
          (f.type.includes('text') || f.type.includes('pdf') || f.type.includes('document') || 
           f.name.match(/\.(txt|pdf|doc|docx)$/i))
        );
        const attachments = [];
        let extractedTexts = [];
        
        // Process images (only if model supports them)
        if (supportsImages && imageFiles.length > 0) {
          for (const file of imageFiles) {
            try {
              const base64Data = await fileToBase64(file);
              attachments.push(base64Data);
            } catch (error) {
              console.error(`Error converting ${file.name} to base64:`, error);
            }
          }
        } else if (!supportsImages && imageFiles.length > 0) {
          // Reject images for non-vision models
          setErrorMessage('Images are not supported by this model. Please use text-based documents (.txt files) instead.');
          // Remove image files from attached files
          setAttachedFiles(prev => prev.filter(f => !f.type.startsWith('image/')));
          // Auto-dismiss error after 5 seconds
          setTimeout(() => setErrorMessage(null), 5000);
          return;
        }
        
        // Process text documents (for non-vision models)
        if (!supportsImages && documentFiles.length > 0) {
          setIsExtractingText(true);
          try {
            for (const file of documentFiles) {
              try {
                const extractedText = await extractTextFromDocument(file);
                if (extractedText && extractedText.length > 0) {
                  extractedTexts.push(`[Text from ${file.name}]:\n${extractedText}`);
                } else {
                  extractedTexts.push(`[No text found in ${file.name}]`);
                }
              } catch (error) {
                console.error(`Error extracting text from ${file.name}:`, error);
                extractedTexts.push(`[Failed to extract text from ${file.name}: ${error.message}]`);
              }
            }
          } finally {
            setIsExtractingText(false);
          }
        }

        // Combine message text with extracted document text
        let finalMessage = messageText;
        if (extractedTexts.length > 0) {
          const documentText = extractedTexts.join('\n\n');
          finalMessage = messageText 
            ? `${messageText}\n\n${documentText}`
            : documentText;
        }

        // If only images are attached (no text), use empty string
        // The API will add a default prompt automatically
        if (!finalMessage.trim() && attachments.length > 0) {
          finalMessage = '';
        }

        // Collect image preview URLs for the message
        const imageUrls = imageFiles
          .filter(f => imagePreviewsToSave[f.name])
          .map(f => imagePreviewsToSave[f.name]);

        // Enable streaming by default
        await sendMessage(finalMessage, {
          stream: true,
          attachments: attachments.length > 0 ? attachments : undefined,
          imagePreviews: imageUrls.length > 0 ? imageUrls : undefined, // Pass image previews
          onChunk: (chunk) => {
            // Update streaming text in real-time
            setStreamingText(prev => prev + chunk);
          },
        });
        setStreamingText("");
      } catch (error) {
        console.error("Error sending message:", error);
        setStreamingText("");
        setIsExtractingText(false);
      }
    }
  };

  // Get theme-aware classes for MessageInput
  const getInputClasses = () => {
    if (settings.theme === "light") {
      return {
        inputContainer: "bg-gray-200 rounded-2xl",
        textarea: "w-full bg-transparent border-none focus:ring-0 rounded-2xl py-4 px-5 resize-none text-base placeholder-gray-500 text-gray-900 transition",
        actionButton: "flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors text-sm font-medium",
        actionButtonPrimary: "flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-700 text-white hover:bg-gray-600 transition-colors text-sm font-medium",
      };
    } else if (settings.theme === "black") {
      return {
        inputContainer: "bg-gray-800 rounded-2xl",
        textarea: "w-full bg-transparent border-none focus:ring-0 rounded-2xl py-4 px-5 resize-none text-base placeholder-gray-400 text-gray-100 transition",
        actionButton: "flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors text-sm font-medium",
        actionButtonPrimary: "flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-700 text-white hover:bg-gray-600 transition-colors text-sm font-medium",
      };
    } else {
      return {
        inputContainer: "bg-gray-800 rounded-2xl",
        textarea: "w-full bg-transparent border-none focus:ring-0 rounded-2xl py-4 px-5 resize-none text-base placeholder-gray-400 text-gray-100 transition",
        actionButton: "flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-800 text-gray-300 hover:bg-gray-700 transition-colors text-sm font-medium",
        actionButtonPrimary: "flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gray-700 text-white hover:bg-gray-600 transition-colors text-sm font-medium",
      };
    }
  };

  const inputClasses = getInputClasses();
  const hasText = inputValue.trim().length > 0;
  
  const actionButtons = [
    { id: "attach", label: "Attach", icon: "attach_file" },
    { id: "search", label: "Search", icon: "language" },
    { id: "study", label: "Study", icon: "menu_book" },
    { id: "create-image", label: "Create image", icon: "image", disabled: !supportsImages },
  ];

  // Voice button or Arrow button based on input
  const submitButton = hasText || attachedFiles.length > 0
    ? { id: "submit", label: "Send", icon: "arrow_upward", primary: true, isSubmit: true }
    : { id: "voice", label: "Voice", icon: "mic", primary: true, onClick: handleVoiceClick };

  return (
    <footer className="p-4 lg:p-6 flex-shrink-0 bg-transparent">
      {/* Error Toast Notification */}
      {errorMessage && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-[9999] max-w-md w-full mx-4 animate-slideDown">
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg ${
            settings.theme === "light"
              ? "bg-red-50 border border-red-200 text-red-800"
              : settings.theme === "black"
              ? "bg-red-900/90 border border-red-700/50 text-red-100"
              : "bg-red-900/90 border border-red-700/50 text-red-100"
          }`}>
            <span className="material-symbols-outlined text-xl flex-shrink-0">error</span>
            <p className="text-sm font-medium flex-1">{errorMessage}</p>
            <button
              onClick={() => setErrorMessage(null)}
              className={`flex-shrink-0 p-1 rounded-lg transition-colors ${
                settings.theme === "light"
                  ? "hover:bg-red-100 text-red-600"
                  : "hover:bg-red-800/50 text-red-200"
              }`}
            >
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>
        </div>
      )}
      
      <div className="max-w-4xl mx-auto space-y-3">
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={handleFileChange}
            accept={supportsImages ? "image/*,.pdf,.doc,.docx,.txt" : ".txt,.pdf,.doc,.docx"}
          />

          {/* Document text extraction indicator */}
          {isExtractingText && (
            <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
              settings.theme === "light"
                ? "bg-blue-50 text-blue-700"
                : "bg-blue-900/30 text-blue-300"
            }`}>
              <span className="material-symbols-outlined text-base animate-spin">sync</span>
              <span>Extracting text from documents...</span>
            </div>
          )}

          {/* Attached files preview */}
          {attachedFiles.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              {attachedFiles.map((file, index) => {
                const isImage = file.type.startsWith('image/');
                const previewUrl = isImage ? imagePreviews[file.name] : null;
                
                return (
                  <div
                    key={index}
                    className={`relative flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm ${
                      settings.theme === "light"
                        ? "bg-gray-100 text-gray-700"
                        : "bg-gray-700 text-gray-200"
                    }`}
                  >
                    {isImage && previewUrl ? (
                      <div className="relative">
                        <img
                          src={previewUrl}
                          alt={file.name}
                          className="w-12 h-12 object-cover rounded-md"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(index)}
                          className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
                        >
                          <span className="material-symbols-outlined text-xs">close</span>
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-base">
                          {isImage ? 'image' : 'description'}
                        </span>
                        <span className="max-w-[150px] truncate">{file.name}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(index)}
                          className="ml-1 hover:opacity-70 transition-opacity"
                        >
                          <span className="material-symbols-outlined text-base">close</span>
                        </button>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className={inputClasses.inputContainer}>
          <textarea
            className={inputClasses.textarea}
              placeholder="Ask anything"
            rows="1"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onPaste={handlePaste}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          ></textarea>
          </div>
          
          <div className="flex items-center gap-2 flex-wrap">
            {actionButtons.map((button) => (
            <button
                key={button.id}
              type="button"
                className={`${inputClasses.actionButton} ${
                  button.disabled ? "opacity-50 cursor-not-allowed" : ""
                }`}
                onClick={button.id === "attach" ? handleAttachClick : undefined}
                disabled={button.disabled}
                title={button.disabled ? "Image attachments not supported by this model" : undefined}
              >
                <span className="material-symbols-outlined text-lg">
                  {button.icon}
                </span>
                <span>{button.label}</span>
            </button>
            ))}
            <button
              type={submitButton.isSubmit ? "submit" : "button"}
              className={`${inputClasses.actionButtonPrimary} transition-all duration-300 ease-in-out ${
                isListening ? "animate-pulse" : ""
              } ${isExtractingText ? "opacity-50 cursor-not-allowed" : ""}`}
              onClick={submitButton.onClick}
              disabled={isExtractingText || isLoading}
            >
              <span className="material-symbols-outlined text-lg">
                {isExtractingText ? "sync" : submitButton.icon}
              </span>
              <span>{isExtractingText ? "Extracting..." : submitButton.label}</span>
            </button>
          </div>
        </form>
        <p className={`text-center text-xs ${
          settings.theme === "light" 
            ? "text-gray-500" 
            : settings.theme === "black"
            ? "text-gray-500"
            : "text-gray-400"
        }`}>
          This is a preview. The model may generate inaccurate information.
        </p>
      </div>
    </footer>
  );
};

export default MessageInput;
