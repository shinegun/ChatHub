import { useState, useEffect } from "react";
import { SettingsProvider, useSettings } from "./contexts/SettingsContext";
import { ChatProvider, useChat } from "./contexts/ChatContext";
import Chat from "./components/Chat";
import Header from "./components/Header";
import MessageInput from "./components/MessageInput";
import Sidebar from "./components/Sidebar";
import Settings from "./components/Settings";

function AppContent() {
  const [currentView, setCurrentView] = useState("chat"); // "chat" or "settings"
  const { settings } = useSettings();
  const { activeConversationId, conversations } = useChat();
  
  // Find active conversation from state (so React can track changes)
  const activeConversation = activeConversationId 
    ? conversations.find(conv => conv.id === activeConversationId)
    : null;
  const messages = activeConversation?.messages || [];

  // Apply theme to document root
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "black");
    if (settings.theme === "dark") {
      root.classList.add("dark");
    } else if (settings.theme === "black") {
      root.classList.add("black");
    }
  }, [settings.theme]);

  // Determine background class based on theme
  const getBackgroundClass = () => {
    if (settings.theme === "dark") {
      return "bg-background-dark text-gray-100";
    } else if (settings.theme === "black") {
      return "bg-black text-gray-100";
    }
    return "bg-background-light text-gray-900";
  };

  return (
    <div className={`${getBackgroundClass()} font-sans antialiased min-h-screen`}>
      {currentView === "settings" ? (
        <Settings onBack={() => setCurrentView("chat")} />
      ) : (
        <div className="flex h-screen w-full relative">
          <Sidebar onSettingsClick={() => setCurrentView("settings")} />
          <main className={`flex-1 flex flex-col pl-80 ${
            settings.theme === "dark"
              ? "bg-background-dark"
              : settings.theme === "black"
              ? "bg-black"
              : "bg-background-light"
          }`}>
            <Header />
            <Chat messages={messages} />
            <MessageInput />
          </main>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <SettingsProvider>
      <ChatProvider>
        <AppContent />
      </ChatProvider>
    </SettingsProvider>
  );
}

export default App
