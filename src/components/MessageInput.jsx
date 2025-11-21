import { useState } from "react";
import { useSettings } from "../contexts/SettingsContext";
import { useChat } from "../contexts/ChatContext";
import { getIconButtonClasses } from "../utils/buttonStyles";

const MessageInput = () => {
  const { settings } = useSettings();
  const { sendMessage, isLoading, isStreaming, activeConversationId, createConversation } = useChat();
  const [inputValue, setInputValue] = useState("");
  const [streamingText, setStreamingText] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (inputValue.trim() && !isLoading) {
      const messageText = inputValue;
      setInputValue("");
      setStreamingText("");

      let conversationId = activeConversationId;
      
      // Create conversation if none exists
      if (!conversationId) {
        conversationId = createConversation({ title: messageText.slice(0, 50) });
      }

      try {
        // Enable streaming by default
        await sendMessage(messageText, {
          stream: true,
          onChunk: (chunk) => {
            // Update streaming text in real-time
            setStreamingText(prev => prev + chunk);
          },
        });
        setStreamingText("");
      } catch (error) {
        console.error("Error sending message:", error);
        setStreamingText("");
      }
    }
  };

  // Get theme-aware classes for MessageInput
  const getInputClasses = () => {
    if (settings.theme === "light") {
      return {
        form: "relative bg-white rounded-2xl shadow-float-lg ring-1 ring-gray-200",
        iconButton: "p-2 rounded-full text-gray-500 hover:bg-gray-100 transition-colors",
        textarea: "w-full bg-transparent border-none focus:ring-0 rounded-2xl py-4 pl-14 pr-28 resize-none text-base placeholder-gray-400 text-gray-900 transition",
      };
    } else if (settings.theme === "black") {
      return {
        form: "relative bg-gray-900 rounded-2xl shadow-float-lg ring-1 ring-gray-800",
        iconButton: "p-2 rounded-full text-gray-500 hover:bg-gray-800 transition-colors",
        textarea: "w-full bg-transparent border-none focus:ring-0 rounded-2xl py-4 pl-14 pr-28 resize-none text-base placeholder-gray-500 text-gray-100 transition",
      };
    } else {
      return {
        form: "relative bg-surface-dark rounded-2xl shadow-float-lg ring-1 ring-white/10",
        iconButton: "p-2 rounded-full text-gray-400 hover:bg-white/10 transition-colors",
        textarea: "w-full bg-transparent border-none focus:ring-0 rounded-2xl py-4 pl-14 pr-28 resize-none text-base placeholder-gray-400 text-gray-100 transition",
      };
    }
  };

  const inputClasses = getInputClasses();

  return (
    <footer className="p-4 lg:p-6 flex-shrink-0 bg-transparent">
      <div className="max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className={inputClasses.form}>
          <div className="absolute left-0 top-0 bottom-0 flex items-center pl-3">
            <button
              type="button"
              className={inputClasses.iconButton}
            >
              <span className="material-symbols-outlined text-2xl">add_photo_alternate</span>
            </button>
          </div>
          <textarea
            className={inputClasses.textarea}
            placeholder="Message ChatHub..."
            rows="1"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          ></textarea>
          <div className="absolute right-0 top-0 bottom-0 flex items-center pr-3 gap-1">
            <button
              type="button"
              className={inputClasses.iconButton}
            >
              <span className="material-symbols-outlined text-2xl">mic</span>
            </button>
            <button
              type="submit"
              className={getIconButtonClasses(settings.buttonStyle)}
            >
              <span
                className={`material-symbols-outlined ${
                  settings.buttonStyle?.size === 0
                    ? "text-base"
                    : settings.buttonStyle?.size === 2
                    ? "text-2xl"
                    : "text-xl"
                }`}
              >
                arrow_upward
              </span>
            </button>
          </div>
        </form>
        <p className={`text-center text-xs mt-3 ${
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
