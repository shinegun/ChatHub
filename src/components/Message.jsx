import { useSettings } from "../contexts/SettingsContext";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const Message = ({ message }) => {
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
  
  const isStreaming = message.metadata?.streaming;

  return (
    <div className={`flex items-start gap-4 ${isUser ? "justify-end" : ""}`}>
      {!isUser && (
        <div className={`w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center ring-1 ring-inset ${
          settings.theme === "light" ? "ring-gray-300" : "ring-white/5"
        } ${getAvatarClasses()}`}>
          <span className="material-symbols-outlined text-lg">psychology</span>
        </div>
      )}
      <div className={`flex-1 flex ${isUser ? "justify-end" : ""}`}>
        <div className={`p-4 rounded-2xl shadow-float ${getBubbleClasses()} max-w-3xl ${isUser ? "" : "prose prose-sm max-w-none"}`}>
          {isUser ? (
            <p className="leading-relaxed whitespace-pre-wrap">{text}</p>
          ) : (
            <div className="markdown-content relative">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  // Headings
                  h1: ({ node, ...props }) => (
                    <h1 className={`text-2xl font-bold mb-3 mt-4 first:mt-0 ${
                      settings.theme === "light" ? "text-gray-900" : "text-white"
                    }`} {...props} />
                  ),
                  h2: ({ node, ...props }) => (
                    <h2 className={`text-xl font-bold mb-2 mt-4 first:mt-0 ${
                      settings.theme === "light" ? "text-gray-900" : "text-white"
                    }`} {...props} />
                  ),
                  h3: ({ node, ...props }) => (
                    <h3 className={`text-lg font-semibold mb-2 mt-3 first:mt-0 ${
                      settings.theme === "light" ? "text-gray-900" : "text-white"
                    }`} {...props} />
                  ),
                  // Paragraphs
                  p: ({ node, ...props }) => (
                    <p className={`leading-relaxed mb-3 last:mb-0 ${
                      settings.theme === "light" ? "text-gray-900" : "text-gray-100"
                    }`} {...props} />
                  ),
                  // Lists
                  ul: ({ node, ...props }) => (
                    <ul className={`list-disc list-inside mb-3 space-y-1 ${
                      settings.theme === "light" ? "text-gray-900" : "text-gray-100"
                    }`} {...props} />
                  ),
                  ol: ({ node, ...props }) => (
                    <ol className={`list-decimal list-inside mb-3 space-y-1 ${
                      settings.theme === "light" ? "text-gray-900" : "text-gray-100"
                    }`} {...props} />
                  ),
                  li: ({ node, ...props }) => (
                    <li className={`ml-4 ${
                      settings.theme === "light" ? "text-gray-900" : "text-gray-100"
                    }`} {...props} />
                  ),
                  // Bold
                  strong: ({ node, ...props }) => (
                    <strong className={`font-bold ${
                      settings.theme === "light" ? "text-gray-900" : "text-white"
                    }`} {...props} />
                  ),
                  // Italic
                  em: ({ node, ...props }) => (
                    <em className={`italic ${
                      settings.theme === "light" ? "text-gray-900" : "text-gray-100"
                    }`} {...props} />
                  ),
                  // Code blocks
                  code: ({ node, inline, ...props }) => {
                    if (inline) {
                      return (
                        <code className={`px-1.5 py-0.5 rounded text-sm font-mono ${
                          settings.theme === "light"
                            ? "bg-gray-200 text-gray-800"
                            : "bg-gray-700 text-gray-200"
                        }`} {...props} />
                      );
                    }
                    return (
                      <code className={`block p-3 rounded-lg text-sm font-mono overflow-x-auto mb-3 ${
                        settings.theme === "light"
                          ? "bg-gray-200 text-gray-800"
                          : "bg-gray-700 text-gray-200"
                      }`} {...props} />
                    );
                  },
                  pre: ({ node, ...props }) => (
                    <pre className="mb-3 overflow-x-auto" {...props} />
                  ),
                  // Tables
                  table: ({ node, ...props }) => (
                    <div className="overflow-x-auto mb-3">
                      <table className={`min-w-full border-collapse ${
                        settings.theme === "light"
                          ? "border border-gray-300"
                          : "border border-gray-600"
                      }`} {...props} />
                    </div>
                  ),
                  thead: ({ node, ...props }) => (
                    <thead className={
                      settings.theme === "light"
                        ? "bg-gray-100"
                        : "bg-gray-800"
                    } {...props} />
                  ),
                  tbody: ({ node, ...props }) => (
                    <tbody {...props} />
                  ),
                  tr: ({ node, ...props }) => (
                    <tr className={
                      settings.theme === "light"
                        ? "border-b border-gray-300"
                        : "border-b border-gray-600"
                    } {...props} />
                  ),
                  th: ({ node, ...props }) => (
                    <th className={`px-4 py-2 text-left font-semibold ${
                      settings.theme === "light"
                        ? "text-gray-900 border-r border-gray-300"
                        : "text-white border-r border-gray-600"
                    }`} {...props} />
                  ),
                  td: ({ node, ...props }) => (
                    <td className={`px-4 py-2 ${
                      settings.theme === "light"
                        ? "text-gray-900 border-r border-gray-300"
                        : "text-gray-100 border-r border-gray-600"
                    }`} {...props} />
                  ),
                  // Blockquotes
                  blockquote: ({ node, ...props }) => (
                    <blockquote className={`border-l-4 pl-4 my-3 italic ${
                      settings.theme === "light"
                        ? "border-gray-400 text-gray-700"
                        : "border-gray-500 text-gray-300"
                    }`} {...props} />
                  ),
                  // Links
                  a: ({ node, ...props }) => (
                    <a className={`text-primary underline hover:opacity-80`} {...props} />
                  ),
                  // Horizontal rule
                  hr: ({ node, ...props }) => (
                    <hr className={`my-4 ${
                      settings.theme === "light"
                        ? "border-gray-300"
                        : "border-gray-600"
                    }`} {...props} />
                  ),
                }}
              >
                {text}
              </ReactMarkdown>
              {isStreaming && (
                <span className={`inline-block w-0.5 h-4 ml-1 align-middle animate-pulse ${
                  settings.theme === "light" ? "bg-gray-900" : "bg-gray-100"
                }`} />
              )}
            </div>
          )}
        </div>
      </div>
      {isUser && (
        <img
          alt="User avatar"
          className="w-9 h-9 rounded-full flex-shrink-0"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDR8kn5PN4wD58QghyJ-R3Va0ukE6rSg9h7A5B6KiNssddbGG9PAOCBYtksMYGREbmZmnYxcHHzzqg45vR8HIAkB0ccxwkQ6OnH4omMk6atf43DXlX6hZTRax-KaTiSYoJYBLc_ajtoF2v7daeA8iaMC_SVQ6MTtmY4MFH0XCtRaav_jj2tYYKcyrppOoKXyvQOPm27yb81-8EWKmihgEVLmO4DYalsqudQ4uzyZtl0gjM3Fg6qH-f13FE20usJxHHwMejKy-bl2-KL"
        />
      )}
    </div>
  );
};

export default Message;
