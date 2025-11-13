import { useSettings } from "../contexts/SettingsContext";
import Message from "./Message";

const Chat = ({ messages }) => {
  const { settings } = useSettings();

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-10">
      <div className="max-w-4xl mx-auto space-y-10">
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
          messages.map((message) => (
            <Message key={message.id || message.timestamp} message={message} />
          ))
        )}
      </div>
    </div>
  );
};

export default Chat;
