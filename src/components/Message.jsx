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

  // Determine bubble and text colors based on theme with glassmorphism
  const getBubbleClasses = () => {
    if (settings.theme === "light") {
      return isUser
        ? "bg-primary/90 backdrop-blur-md text-white rounded-tr-md border border-white/20 shadow-lg"
        : "bg-white/80 backdrop-blur-md text-gray-900 rounded-tl-md border border-gray-200/50 shadow-lg";
    } else if (settings.theme === "black") {
      return isUser
        ? "bg-primary/80 backdrop-blur-md text-white rounded-tr-md border border-primary/30 shadow-lg"
        : "bg-gray-900/70 backdrop-blur-md text-gray-100 rounded-tl-md border border-gray-700/50 shadow-lg";
    } else {
      return isUser
        ? "bg-primary/80 backdrop-blur-md text-white rounded-tr-md border border-primary/30 shadow-lg"
        : "bg-gray-800/60 backdrop-blur-md text-gray-100 rounded-tl-md border border-gray-700/40 shadow-lg";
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

  return (
    <div 
      className={`flex items-start gap-4 ${isUser ? "justify-end" : ""}`}
      style={{ 
        transition: 'opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1), transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        opacity: isVisible ? 1 : 0,
        transform: isVisible 
          ? 'translateY(0) translateX(0)' 
          : (isUser ? 'translateX(20px) translateY(10px)' : 'translateX(-20px) translateY(10px)')
      }}
    >
      {!isUser && (
        <div className={`w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center ring-1 ring-inset transition-all duration-300 ${
          settings.theme === "light" ? "ring-gray-300" : "ring-white/5"
        } ${getAvatarClasses()}`}>
          <span className="material-symbols-outlined text-lg">psychology</span>
        </div>
      )}
      <div className={`flex-1 flex ${isUser ? "justify-end" : ""}`}>
        <div className={`p-4 rounded-2xl shadow-float message-bubble ${getBubbleClasses()} max-w-3xl ${isUser ? "" : "prose prose-sm max-w-none"}`}>
          {isUser ? (
            <p className="leading-relaxed whitespace-pre-wrap">{text}</p>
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
      {isUser && (
        <img
          alt="User avatar"
          className="w-9 h-9 rounded-full flex-shrink-0 transition-all duration-300 hover:scale-105"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDR8kn5PN4wD58QghyJ-R3Va0ukE6rSg9h7A5B6KiNssddbGG9PAOCBYtksMYGREbmZmnYxcHHzzqg45vR8HIAkB0ccxwkQ6OnH4omMk6atf43DXlX6hZTRax-KaTiSYoJYBLc_ajtoF2v7daeA8iaMC_SVQ6MTtmY4MFH0XCtRaav_jj2tYYKcyrppOoKXyvQOPm27yb81-8EWKmihgEVLmO4DYalsqudQ4uzyZtl0gjM3Fg6qH-f13FE20usJxHHwMejKy-bl2-KL"
        />
      )}
    </div>
  );
};

export default Message;
