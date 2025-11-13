import { createContext, useContext, useState, useEffect } from "react";

const SettingsContext = createContext();

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within a SettingsProvider");
  }
  return context;
};

export const SettingsProvider = ({ children }) => {
  const defaultSettings = {
    buttonStyle: { shape: "rounded-lg", size: 1 },
    theme: "light",
    font: { family: "The quick brown fox jumps.", size: 2 },
  };

  const [settings, setSettings] = useState(defaultSettings);

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem("appSettings");
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings(parsed);
        // Apply saved theme
        const root = document.documentElement;
        root.classList.remove("dark", "black");
        if (parsed.theme === "dark") {
          root.classList.add("dark");
        } else if (parsed.theme === "black") {
          root.classList.add("black");
        }
      } catch (e) {
        console.error("Error loading settings:", e);
      }
    }
  }, []);

  const updateSettings = (newSettings) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      // Apply theme immediately if theme changed
      if (newSettings.theme !== undefined) {
        const root = document.documentElement;
        root.classList.remove("dark", "black");
        if (updated.theme === "dark") {
          root.classList.add("dark");
        } else if (updated.theme === "black") {
          root.classList.add("black");
        }
      }
      return updated;
    });
  };

  const saveSettings = () => {
    localStorage.setItem("appSettings", JSON.stringify(settings));
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    const root = document.documentElement;
    root.classList.remove("dark", "black");
    localStorage.removeItem("appSettings");
  };

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateSettings,
        saveSettings,
        resetSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

