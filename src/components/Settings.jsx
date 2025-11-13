import { useState } from "react";
import { useSettings } from "../contexts/SettingsContext";
import SettingsNav from "./settings/SettingsNav";
import SettingsContent from "./settings/SettingsContent";

const Settings = ({ onBack }) => {
  const [activeSection, setActiveSection] = useState("appearance");
  const { settings } = useSettings();

  const getSettingsClasses = () => {
    if (settings.theme === "light") {
      return {
        container: "bg-background-light",
        card: "bg-white",
        backButton: "text-gray-500 hover:bg-gray-100",
      };
    } else if (settings.theme === "black") {
      return {
        container: "bg-black",
        card: "bg-gray-900",
        backButton: "text-gray-400 hover:bg-gray-800",
      };
    } else {
      return {
        container: "bg-background-dark",
        card: "bg-gray-800",
        backButton: "text-gray-400 hover:bg-gray-700",
      };
    }
  };

  const classes = getSettingsClasses();

  return (
    <div className={`flex items-center justify-center min-h-screen p-4 sm:p-6 lg:p-8 ${classes.container}`}>
      <div className={`w-full max-w-6xl mx-auto ${classes.card} rounded-2xl shadow-2xl flex overflow-hidden relative`}>
        {onBack && (
          <button
            onClick={onBack}
            className={`absolute top-4 right-4 z-10 p-2 rounded-lg ${classes.backButton} transition-colors`}
            aria-label="Back to chat"
            title="Back to chat"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        )}
        <SettingsNav activeSection={activeSection} setActiveSection={setActiveSection} />
        <SettingsContent activeSection={activeSection} />
      </div>
    </div>
  );
};

export default Settings;

