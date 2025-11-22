import { useSettings } from "../contexts/SettingsContext";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { createMarkdownComponents } from "../utils/markdownComponents.jsx";

const Message = ({ message, index = 0 }) => {
  const { text, sender } = message;
  const isUser = sender === "user";
  const { settings } = useSettings();

  // Determine bubble and text colors - Apple-style clean design
  const getBubbleClasses = () => {
    if (settings.theme === "light") {
      return isUser
        ? "bg-primary text-white shadow-sm"
        : "bg-white text-gray-900 border border-gray-200/60 shadow-sm";
    } else if (settings.theme === "black") {
      return isUser
        ? "bg-primary text-white shadow-sm"
        : "bg-gray-900 text-gray-100 border border-gray-700/40 shadow-sm";
    } else {
      return isUser
        ? "bg-primary text-white shadow-sm"
        : "bg-gray-800 text-gray-100 border border-gray-700/30 shadow-sm";
    }
  };

  const getAvatarClasses = () => {
    if (settings.theme === "light") {
      return "bg-white/80 backdrop-blur-md text-gray-700 border border-gray-200/50";
    } else {
      return "bg-gray-800/60 backdrop-blur-md text-gray-300 border border-gray-700/40";
    }
  };
  
  const isStreaming = message.metadata?.streaming === true;
  const markdownRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  // No preprocessing needed - rehype-raw will handle <br> tags as HTML
  const processedText = text;

  // Trigger fade-in animation when message mounts
  useEffect(() => {
    // Stagger animation for initial messages, minimal delay for new ones
    // Only apply stagger to first 5 messages to avoid long delays
    const delay = index < 5 ? index * 50 : 20;
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, delay);
    
    return () => clearTimeout(timer);
  }, [index]);

  // Append cursor to the last paragraph when streaming
  useEffect(() => {
    if (!isStreaming || !markdownRef.current) {
      // Remove cursor when not streaming
      const existingCursor = markdownRef.current?.querySelector('.streaming-cursor');
      if (existingCursor) {
        existingCursor.remove();
      }
      return;
    }

    const updateCursor = () => {
      if (!markdownRef.current) return;
      
      // Remove any existing cursor first
      const existingCursor = markdownRef.current.querySelector('.streaming-cursor');
      if (existingCursor) {
        existingCursor.remove();
      }
      
      // Find the last paragraph
      const paragraphs = markdownRef.current.querySelectorAll('p');
      const lastParagraph = paragraphs[paragraphs.length - 1];
      
      if (lastParagraph) {
        // Create cursor element - make it more visible
        const cursor = document.createElement('span');
        cursor.className = 'streaming-cursor';
        const bgColor = settings.theme === "light" ? '#111827' : '#f3f4f6';
        cursor.setAttribute('style', `
          display: inline-block !important;
          width: 3px !important;
          height: 1.2em !important;
          margin-left: 4px !important;
          vertical-align: baseline !important;
          background-color: ${bgColor} !important;
          animation: pulse 1s ease-in-out infinite !important;
          opacity: 1 !important;
          border-radius: 1px;
        `);
        
        // Add text content as fallback visibility
        cursor.textContent = '▊';
        cursor.style.color = bgColor;
        cursor.style.fontSize = '1em';
        cursor.style.lineHeight = '1';
        
        // Append to last paragraph
        lastParagraph.appendChild(cursor);
      }
    };

    // Use multiple attempts to ensure DOM is ready
    const timeout1 = setTimeout(updateCursor, 10);
    const timeout2 = setTimeout(updateCursor, 100);
    const rafId = requestAnimationFrame(updateCursor);
    
    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
      cancelAnimationFrame(rafId);
      // Clean up cursor
      if (markdownRef.current) {
        const existingCursor = markdownRef.current.querySelector('.streaming-cursor');
        if (existingCursor) {
          existingCursor.remove();
        }
      }
    };
  }, [isStreaming, text, settings.theme]);

  // Check if user message has images
  const hasImages = isUser && message.metadata?.imagePreviews && message.metadata.imagePreviews.length > 0;
  const hasText = text && text.trim().length > 0;

  return (
    <div 
      className={`flex flex-col items-end ${isUser ? "justify-end" : "items-start"}`}
      style={{ 
        transition: 'opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1), transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        opacity: isVisible ? 1 : 0,
        transform: isVisible 
          ? 'translateY(0) translateX(0)' 
          : (isUser ? 'translateX(20px) translateY(10px)' : 'translateX(-20px) translateY(10px)')
      }}
    >
      {/* Show images outside and above the message bubble */}
      {hasImages && (
        <div className="flex flex-wrap gap-2 mb-2 max-w-3xl">
          {message.metadata.imagePreviews.map((imageUrl, idx) => (
            <img
              key={idx}
              src={imageUrl}
              alt={`Attachment ${idx + 1}`}
              className="max-w-[300px] max-h-[300px] object-cover rounded-xl shadow-md"
            />
          ))}
        </div>
      )}
      
      {/* Only show message bubble if there's text */}
      {hasText && (
        <div className={`flex ${isUser ? "justify-end" : ""}`}>
          <div className={`px-4 py-2 rounded-3xl message-bubble ${getBubbleClasses()} max-w-3xl ${isUser ? "" : "prose prose-sm max-w-none"}`}>
            {isUser ? (
              <p className="leading-relaxed whitespace-pre-wrap text-base">{text}</p>
            ) : (
              <div className="markdown-content relative" ref={markdownRef}>
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeRaw]}
                  components={createMarkdownComponents(settings.theme, isStreaming, markdownRef)}
                >
                  {processedText}
                </ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Message;
