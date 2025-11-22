import { useSettings } from "../contexts/SettingsContext";
import { useEffect, useRef } from "react";
import Message from "./Message";

const Chat = ({ messages }) => {
  const { settings } = useSettings();
  const chatContainerRef = useRef(null);
  const messagesEndRef = useRef(null);
  const isUserScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef(null);
  const lastMessageTextRef = useRef('');
  const lastScrollTopRef = useRef(0);
  const userScrolledUpRef = useRef(false);

  // Check if user is near the bottom of the chat
  const isNearBottom = () => {
    const container = chatContainerRef.current;
    if (!container) return true;
    
    const threshold = 200; // pixels from bottom (increased threshold)
    const scrollTop = container.scrollTop;
    const scrollHeight = container.scrollHeight;
    const clientHeight = container.clientHeight;
    
    return scrollHeight - scrollTop - clientHeight < threshold;
  };

  // Scroll to bottom smoothly
  const scrollToBottom = (behavior = 'smooth') => {
    const container = chatContainerRef.current;
    
    if (container) {
      if (behavior === 'auto') {
        // Instant scroll
        container.scrollTop = container.scrollHeight;
      } else {
        // Smooth scroll
        container.scrollTo({
          top: container.scrollHeight,
          behavior: 'smooth'
        });
      }
    }
  };

  // Handle scroll events to detect user scrolling
  const handleScroll = () => {
    const container = chatContainerRef.current;
    if (!container) return;
    
    const currentScrollTop = container.scrollTop;
    const scrollHeight = container.scrollHeight;
    const clientHeight = container.clientHeight;
    const distanceFromBottom = scrollHeight - currentScrollTop - clientHeight;
    
    // Detect if user scrolled up (scroll position decreased)
    if (currentScrollTop < lastScrollTopRef.current) {
      userScrolledUpRef.current = true;
      isUserScrollingRef.current = true;
    } else if (currentScrollTop > lastScrollTopRef.current) {
      // User scrolled down - might be trying to get back to bottom
      // Only reset if they're near bottom
      if (distanceFromBottom < 200) {
        userScrolledUpRef.current = false;
      }
    }
    
    lastScrollTopRef.current = currentScrollTop;
    
    // Clear existing timeout
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    
    // Reset flags after user stops scrolling for a longer period
    scrollTimeoutRef.current = setTimeout(() => {
      // Only reset if user is near bottom
      if (isNearBottom()) {
        isUserScrollingRef.current = false;
        userScrolledUpRef.current = false;
      }
    }, 1000); // Increased timeout to 1 second
  };

  // Auto-scroll when messages change
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      const isStreaming = lastMessage?.metadata?.streaming;
      const lastMessageText = lastMessage?.text || '';
      const isNewMessage = lastMessageText !== lastMessageTextRef.current;
      
      // Update ref for next comparison
      lastMessageTextRef.current = lastMessageText;
      
      // Small delay to ensure DOM is updated
      const timeoutId = setTimeout(() => {
        const nearBottom = isNearBottom();
        const userHasScrolledUp = userScrolledUpRef.current;
        
        // Only auto-scroll if user is near the bottom
        // If user has scrolled up, don't interrupt them - wait until they scroll back down
        if (nearBottom && !userHasScrolledUp) {
          // Use smooth scroll for regular updates, instant for streaming updates
          scrollToBottom(isStreaming ? 'auto' : 'smooth');
        }
      }, isStreaming ? 50 : 100);

      return () => clearTimeout(timeoutId);
    }
  }, [messages]);

  // Scroll to bottom on initial mount if there are messages
  useEffect(() => {
    if (messages.length > 0) {
      // Use instant scroll on initial load
      setTimeout(() => {
        scrollToBottom('auto');
      }, 100);
    }
  }, []);

  return (
    <div 
      ref={chatContainerRef}
      className="flex-1 overflow-y-auto px-6 lg:px-10 py-4 lg:py-6"
      onScroll={handleScroll}
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <p className={`text-lg ${
                settings.theme === "light" ? "text-gray-500" : "text-gray-400"
              }`}>
                Start a conversation by sending a message
              </p>
            </div>
          </div>
        ) : (
          <>
            {messages.map((message, index) => (
              <Message 
                key={message.id || message.timestamp} 
                message={message}
                index={index}
              />
            ))}
            {/* Invisible element at the bottom for scroll reference */}
            <div ref={messagesEndRef} className="h-0" />
          </>
        )}
      </div>
    </div>
  );
};

export default Chat;
