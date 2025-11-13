import { useSettings } from "../../contexts/SettingsContext";
import { getButtonClasses } from "../../utils/buttonStyles";

const ThemeSelector = ({ onThemeChange, initialTheme }) => {
  const { settings } = useSettings();
  // Use settings.theme directly, fallback to initialTheme if settings not loaded yet
  const selectedTheme = settings.theme || initialTheme || "light";

  const themes = [
    { id: "light", name: "Light", bg: "bg-white", border: "border-gray-300" },
    { id: "dark", name: "Dark", bg: "bg-gray-800", border: "border-gray-600" },
    { id: "black", name: "Black", bg: "bg-black", border: "border-gray-700" },
  ];

  const handleThemeSelect = (themeId) => {
    onThemeChange?.(themeId);
  };

  const getSectionClasses = () => {
    if (settings.theme === "light") {
      return {
        title: "text-xl font-semibold text-gray-900 mb-5",
        themeLabel: "mt-2 block text-sm text-gray-600",
        previewBg: "bg-gray-100",
        previewText: "text-sm font-medium text-gray-600",
        previewBubble: "bg-white",
        previewBubbleText: "text-sm text-gray-800",
        input: "flex-grow bg-white border border-gray-300 rounded-lg py-2 px-3 text-sm focus:ring-primary focus:border-primary",
      };
    } else if (settings.theme === "black") {
      return {
        title: "text-xl font-semibold text-white mb-5",
        themeLabel: "mt-2 block text-sm text-gray-400",
        previewBg: "bg-black",
        previewText: "text-sm font-medium text-gray-400",
        previewBubble: "bg-gray-800",
        previewBubbleText: "text-sm text-gray-200",
        input: "flex-grow bg-gray-900 border border-gray-700 rounded-lg py-2 px-3 text-sm focus:ring-primary focus:border-primary",
      };
    } else {
      return {
        title: "text-xl font-semibold text-white mb-5",
        themeLabel: "mt-2 block text-sm text-gray-400",
        previewBg: "bg-gray-900/50",
        previewText: "text-sm font-medium text-gray-400",
        previewBubble: "bg-gray-700",
        previewBubbleText: "text-sm text-gray-200",
        input: "flex-grow bg-gray-700 border border-gray-600 rounded-lg py-2 px-3 text-sm focus:ring-primary focus:border-primary",
      };
    }
  };

  const classes = getSectionClasses();

  return (
    <section>
      <h3 className={classes.title}>
        Color Theme
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="flex items-center flex-wrap gap-4">
          {themes.map((theme) => (
            <div key={theme.id} className="text-center">
              <button
                onClick={() => handleThemeSelect(theme.id)}
                className={`w-16 h-16 ${theme.bg} border-2 ${theme.border} rounded-full flex items-center justify-center ${
                  selectedTheme === theme.id
                    ? `ring-2 ring-offset-2 ring-primary ${
                        settings.theme === "light" ? "ring-offset-white" : "ring-offset-gray-800"
                      }`
                    : `hover:ring-2 hover:ring-offset-2 hover:ring-primary ${
                        settings.theme === "light" ? "hover:ring-offset-white" : "hover:ring-offset-gray-800"
                      }`
                } interactive-element`}
              >
                <span
                  className={`material-symbols-outlined text-primary ${
                    selectedTheme === theme.id ? "opacity-100" : "opacity-0"
                  }`}
                >
                  check_circle
                </span>
              </button>
              <span className={classes.themeLabel}>
                {theme.name}
              </span>
            </div>
          ))}
        </div>
        <div className={`${classes.previewBg} p-4 rounded-xl`}>
          <p className={`${classes.previewText} mb-3`}>
            Theme Preview
          </p>
          <div className="space-y-3">
            <div className="flex justify-start">
              <div className={`${classes.previewBubble} p-3 rounded-lg rounded-bl-none shadow-sm max-w-xs`}>
                <p className={classes.previewBubbleText}>Hello!</p>
              </div>
            </div>
            <div className="flex justify-end">
              <div className="bg-primary p-3 rounded-lg rounded-br-none shadow-sm max-w-xs">
                <p className="text-sm text-white">Hi there!</p>
              </div>
            </div>
            <div className="flex justify-start">
              <div className={`${classes.previewBubble} p-3 rounded-lg rounded-bl-none shadow-sm max-w-xs`}>
                <p className={classes.previewBubbleText}>Roboto!</p>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <input
                className={classes.input}
                placeholder="Send"
                type="text"
              />
              <button className={getButtonClasses(settings.buttonStyle)}>
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ThemeSelector;

