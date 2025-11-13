import { useState, useEffect } from "react";
import { useSettings } from "../../contexts/SettingsContext";

const FontPreferences = ({ onFontChange, initialFont }) => {
  const { settings } = useSettings();
  const [fontFamily, setFontFamily] = useState(initialFont?.family || "The quick brown fox jumps.");
  const [fontSize, setFontSize] = useState(initialFont?.size ?? 2);

  const getSectionClasses = () => {
    if (settings.theme === "light") {
      return {
        title: "text-xl font-semibold text-gray-900 mb-5",
        label: "block text-sm font-medium text-gray-600 mb-3",
        input: "w-full border-gray-300 bg-gray-50 text-gray-900 rounded-lg pl-4 pr-10 py-2.5 focus:ring-primary focus:border-primary",
        inputIcon: "text-gray-400",
        sliderLabel: "text-sm text-gray-500",
        previewText: "mt-3 text-gray-500",
      };
    } else {
      return {
        title: "text-xl font-semibold text-white mb-5",
        label: "block text-sm font-medium text-gray-400 mb-3",
        input: "w-full border-gray-600 bg-gray-700/50 text-gray-100 rounded-lg pl-4 pr-10 py-2.5 focus:ring-primary focus:border-primary",
        inputIcon: "text-gray-500",
        sliderLabel: "text-sm text-gray-400",
        previewText: "mt-3 text-gray-400",
      };
    }
  };

  const classes = getSectionClasses();

  useEffect(() => {
    if (initialFont) {
      setFontFamily(initialFont.family || "The quick brown fox jumps.");
      setFontSize(initialFont.size ?? 2);
    }
  }, [initialFont]);

  const handleFontFamilyChange = (e) => {
    setFontFamily(e.target.value);
    onFontChange?.({ family: e.target.value, size: fontSize });
  };

  const handleFontSizeChange = (e) => {
    const newSize = parseInt(e.target.value);
    setFontSize(newSize);
    onFontChange?.({ family: fontFamily, size: newSize });
  };

  const fontSizeClasses = {
    0: "text-sm",
    1: "text-base",
    2: "text-lg",
  };

  return (
    <section>
      <h3 className={classes.title}>
        Font Preferences
      </h3>
      <div className="space-y-6">
        <div>
          <label
            className={classes.label}
            htmlFor="font-family"
          >
            Font Family
          </label>
          <div className="relative">
            <input
              className={classes.input}
              id="font-family"
              type="text"
              value={fontFamily}
              onChange={handleFontFamilyChange}
            />
            <span className={`material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 ${classes.inputIcon}`}>
              search
            </span>
          </div>
        </div>
        <div>
          <label
            className={classes.label}
            htmlFor="font-size"
          >
            Font Size
          </label>
          <div className="relative flex items-center gap-4">
            <span className={classes.sliderLabel}>Small</span>
            <input
              className={`w-full h-2 rounded-lg appearance-none cursor-pointer accent-primary ${
                settings.theme === "light" ? "bg-gray-200" : "bg-gray-600"
              }`}
              id="font-size"
              max="2"
              min="0"
              type="range"
              value={fontSize}
              onChange={handleFontSizeChange}
            />
            <span className={classes.sliderLabel}>Large</span>
          </div>
          <p className={`${classes.previewText} ${fontSizeClasses[fontSize]}`}>
            This is a preview of the text
          </p>
        </div>
      </div>
    </section>
  );
};

export default FontPreferences;

