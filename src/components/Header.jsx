import { useState, useEffect, useRef } from "react";
import { useSettings } from "../contexts/SettingsContext";
import { useChat } from "../contexts/ChatContext";

const Header = () => {
  const { settings } = useSettings();
  const { selectedModel, availableModels, switchModel, apiConnected } = useChat();
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowModelDropdown(false);
      }
    };

    if (showModelDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showModelDropdown]);

  const getHeaderClasses = () => {
    if (settings.theme === "light") {
      return {
        header: "flex items-center justify-between p-4 flex-shrink-0 bg-background-light sticky top-0 z-10 border-b border-gray-200",
        button: "flex items-center gap-2 px-4 py-2 bg-white rounded-xl shadow-sm hover:bg-gray-50 transition-colors border border-gray-200",
        buttonText: "font-semibold text-base text-gray-900",
        icon: "text-gray-500",
        iconButton: "p-2.5 rounded-xl text-gray-600 hover:bg-white/80 transition-colors",
      };
    } else if (settings.theme === "black") {
      return {
        header: "flex items-center justify-between p-4 flex-shrink-0 bg-black sticky top-0 z-10 border-b border-gray-800",
        button: "flex items-center gap-2 px-4 py-2 bg-gray-900 rounded-xl shadow-float hover:bg-gray-800 transition-colors ring-1 ring-gray-800",
        buttonText: "font-semibold text-base text-gray-100",
        icon: "text-gray-400",
        iconButton: "p-2.5 rounded-xl text-gray-400 hover:bg-gray-800 transition-colors",
      };
    } else {
      return {
        header: "flex items-center justify-between p-4 flex-shrink-0 header-bg-dark sticky top-0 z-10",
        button: "flex items-center gap-2 px-4 py-2 bg-surface-dark rounded-xl shadow-float hover:bg-white/15 transition-colors ring-1 ring-white/5",
        buttonText: "font-semibold text-base text-gray-50",
        icon: "text-gray-400",
        iconButton: "p-2.5 rounded-xl text-gray-300 hover:bg-white/10 transition-colors",
      };
    }
  };

  const classes = getHeaderClasses();

  const handleModelSelect = async (model) => {
    await switchModel(model);
    setShowModelDropdown(false);
  };

  return (
    <header className={classes.header}>
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setShowModelDropdown(!showModelDropdown)}
          className={classes.button}
        >
          <span className={classes.buttonText}>{selectedModel || "GPT-4o"}</span>
          <span className={`material-symbols-outlined ${classes.icon}`}>expand_more</span>
        </button>
        {showModelDropdown && (
          <div className={`absolute top-full mt-2 left-0 min-w-[200px] rounded-xl shadow-lg z-50 ${
            settings.theme === "light"
              ? "bg-white border border-gray-200"
              : "bg-surface-dark border border-gray-700"
          }`}>
            <div className="p-2">
              {availableModels.length > 0 ? (
                availableModels.map((model) => (
                  <button
                    key={model}
                    onClick={() => handleModelSelect(model)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      selectedModel === model
                        ? "bg-primary text-white"
                        : settings.theme === "light"
                        ? "text-gray-700 hover:bg-gray-100"
                        : "text-gray-300 hover:bg-white/10"
                    }`}
                  >
                    {model}
                  </button>
                ))
              ) : (
                <div className={`px-3 py-2 text-sm ${
                  settings.theme === "light" ? "text-gray-500" : "text-gray-400"
                }`}>
                  {apiConnected ? "No models available" : "API not connected"}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <div className={`text-xs px-2 py-1 rounded ${
          apiConnected
            ? "bg-green-500/20 text-green-400"
            : "bg-red-500/20 text-red-400"
        }`}>
          {apiConnected ? "● Connected" : "● Disconnected"}
        </div>
        <button className={classes.iconButton}>
          <span className="material-symbols-outlined text-xl">ios_share</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
