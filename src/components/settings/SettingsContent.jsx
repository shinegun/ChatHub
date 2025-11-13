import { useSettings } from "../../contexts/SettingsContext";
import ButtonStyleSelector from "./ButtonStyleSelector";
import ThemeSelector from "./ThemeSelector";
import FontPreferences from "./FontPreferences";
import ProfileSettings from "./ProfileSettings";

const SettingsContent = ({ activeSection }) => {
  const { settings, updateSettings, saveSettings, resetSettings } = useSettings();

  const handleButtonStyleChange = (style) => {
    updateSettings({ buttonStyle: style });
  };

  const handleThemeChange = (theme) => {
    updateSettings({ theme });
    // Theme is applied in context's updateSettings
  };

  const handleFontChange = (font) => {
    updateSettings({ font });
  };

  const handleReset = () => {
    resetSettings();
  };

  const handleSave = () => {
    saveSettings();
    alert("Settings saved successfully!");
  };

  const renderContent = () => {
    switch (activeSection) {
      case "appearance":
        return (
          <>
            <ButtonStyleSelector
              onStyleChange={handleButtonStyleChange}
              initialStyle={settings.buttonStyle}
            />
            <ThemeSelector
              onThemeChange={handleThemeChange}
              initialTheme={settings.theme}
            />
            <FontPreferences
              onFontChange={handleFontChange}
              initialFont={settings.font}
            />
          </>
        );
      case "profile":
        return <ProfileSettings />;
      case "privacy":
        return (
          <div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-5">
              Privacy Settings
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Privacy settings coming soon...
            </p>
          </div>
        );
      case "notifications":
        return (
          <div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-5">
              Notification Settings
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Notification settings coming soon...
            </p>
          </div>
        );
      case "billing":
        return (
          <div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-5">
              Billing Settings
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Billing settings coming soon...
            </p>
          </div>
        );
      default:
        return null;
    }
  };

  const getContentClasses = () => {
    if (settings.theme === "light") {
      return {
        title: "text-3xl font-bold text-gray-900",
        subtitle: "mt-2 text-gray-500",
        footer: "mt-12 pt-8 border-t border-gray-200",
        resetButton: "px-6 py-2.5 text-sm font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 interactive-element",
      };
    } else if (settings.theme === "black") {
      return {
        title: "text-3xl font-bold text-gray-100",
        subtitle: "mt-2 text-gray-400",
        footer: "mt-12 pt-8 border-t border-gray-800",
        resetButton: "px-6 py-2.5 text-sm font-semibold text-gray-300 bg-gray-800 border border-gray-700 rounded-lg hover:bg-gray-700 interactive-element",
      };
    } else {
      return {
        title: "text-3xl font-bold text-white",
        subtitle: "mt-2 text-gray-400",
        footer: "mt-12 pt-8 border-t border-gray-700",
        resetButton: "px-6 py-2.5 text-sm font-semibold text-gray-300 bg-gray-700 border border-gray-600 rounded-lg hover:bg-gray-600 interactive-element",
      };
    }
  };

  const contentClasses = getContentClasses();

  return (
    <main className="w-3/4 p-8 sm:p-10 lg:p-12 overflow-y-auto">
      <header className="mb-10">
        <h1 className={contentClasses.title}>
          {activeSection === "appearance"
            ? "Customize User Interface"
            : activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}
        </h1>
        <p className={contentClasses.subtitle}>
          {activeSection === "appearance"
            ? "Personalize your experience by adjusting the look and feel of the application."
            : `Manage your ${activeSection} preferences.`}
        </p>
      </header>
      <div className="space-y-12">{renderContent()}</div>
      {activeSection === "appearance" && (
        <footer className={`${contentClasses.footer} flex justify-end gap-4`}>
          <button
            onClick={handleReset}
            className={contentClasses.resetButton}
          >
            Reset
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-primary rounded-lg hover:bg-blue-700 interactive-element shadow-lg shadow-blue-500/20"
          >
            Save Changes
          </button>
        </footer>
      )}
    </main>
  );
};

export default SettingsContent;

