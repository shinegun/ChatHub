import { useState, useEffect } from "react";
import { useSettings } from "../../contexts/SettingsContext";
import { getButtonClasses, getIconButtonClasses } from "../../utils/buttonStyles";

const ButtonStyleSelector = ({ onStyleChange, initialStyle }) => {
  const { settings } = useSettings();
  const [buttonShape, setButtonShape] = useState(initialStyle?.shape || "rounded-lg");
  const [buttonSize, setButtonSize] = useState(initialStyle?.size ?? 1);
  
  const currentStyle = { shape: buttonShape, size: buttonSize };

  const getSectionClasses = () => {
    if (settings.theme === "light") {
      return {
        title: "text-xl font-semibold text-gray-900 mb-5",
        label: "block text-sm font-medium text-gray-600 mb-3",
        sliderLabel: "text-sm text-gray-500",
        previewBg: "bg-gray-100",
        previewText: "text-sm font-medium text-gray-600",
      };
    } else {
      return {
        title: "text-xl font-semibold text-white mb-5",
        label: "block text-sm font-medium text-gray-400 mb-3",
        sliderLabel: "text-sm text-gray-400",
        previewBg: "bg-gray-900/50",
        previewText: "text-sm font-medium text-gray-400",
      };
    }
  };

  const classes = getSectionClasses();

  useEffect(() => {
    if (initialStyle) {
      setButtonShape(initialStyle.shape || "rounded-lg");
      setButtonSize(initialStyle.size ?? 1);
    }
  }, [initialStyle]);

  const handleShapeChange = (shape) => {
    setButtonShape(shape);
    onStyleChange?.({ shape, size: buttonSize });
  };

  const handleSizeChange = (e) => {
    const newSize = parseInt(e.target.value);
    setButtonSize(newSize);
    onStyleChange?.({ shape: buttonShape, size: newSize });
  };

  const sizeClasses = {
    0: "px-3 py-1.5 text-xs",
    1: "px-5 py-2 text-sm",
    2: "px-6 py-3 text-base",
  };

  return (
    <section>
      <h3 className={classes.title}>
        Button Style
      </h3>
      <div className="space-y-6">
        <div>
          <label className={classes.label}>
            Shape
          </label>
          <div className="flex items-center gap-4 flex-wrap">
            <button
              onClick={() => handleShapeChange("rounded-lg")}
              className={`px-5 py-2 text-sm font-medium bg-primary text-white rounded-lg shadow-md interactive-element ${
                buttonShape === "rounded-lg" ? "ring-2 ring-offset-2 ring-primary" : ""
              }`}
            >
              Send
            </button>
            <button
              onClick={() => handleShapeChange("rounded-full")}
              className={`px-5 py-2 text-sm font-medium bg-primary text-white rounded-full shadow-md interactive-element ${
                buttonShape === "rounded-full" ? "ring-2 ring-offset-2 ring-primary" : ""
              }`}
            >
              Send
            </button>
            <button
              onClick={() => handleShapeChange("rounded-full-outline")}
              className={`px-5 py-2 text-sm font-medium text-primary border-2 border-primary rounded-full ${
                settings.theme === "light" ? "hover:bg-blue-50" : "hover:bg-blue-900/20"
              } interactive-element ${
                buttonShape === "rounded-full-outline" ? "ring-2 ring-offset-2 ring-primary" : ""
              }`}
            >
              Send
            </button>
            <button
              onClick={() => handleShapeChange("sharp")}
              className={`px-5 py-2 text-sm font-medium text-primary border-2 border-primary ${
                settings.theme === "light" ? "hover:bg-blue-50" : "hover:bg-blue-900/20"
              } interactive-element ${
                buttonShape === "sharp" ? "ring-2 ring-offset-2 ring-primary" : ""
              }`}
            >
              Sharp
            </button>
            <button
              onClick={() => handleShapeChange("subtle")}
              className={`px-5 py-2 text-sm font-medium text-primary ${
                settings.theme === "light" ? "hover:bg-blue-50" : "hover:bg-blue-900/20"
              } rounded-lg interactive-element ${
                buttonShape === "subtle" ? "ring-2 ring-offset-2 ring-primary" : ""
              }`}
            >
              Subtle
            </button>
          </div>
        </div>
        <div>
          <label
            className={classes.label}
            htmlFor="button-size"
          >
            Size
          </label>
          <div className="relative flex items-center gap-4">
            <span className={classes.sliderLabel}>Small</span>
            <input
              className={`w-full h-2 rounded-lg appearance-none cursor-pointer accent-primary ${
                settings.theme === "light" ? "bg-gray-200" : "bg-gray-600"
              }`}
              id="button-size"
              max="2"
              min="0"
              type="range"
              value={buttonSize}
              onChange={handleSizeChange}
            />
            <span className={classes.sliderLabel}>Large</span>
          </div>
          <div className={`mt-4 p-4 ${classes.previewBg} rounded-xl`}>
            <p className={`${classes.previewText} mb-3`}>
              Live Preview
            </p>
            <div className="flex items-center gap-3 flex-wrap">
              <button className={getButtonClasses(currentStyle)}>
                Send Message
              </button>
              <button className={getIconButtonClasses(currentStyle)}>
                <span
                  className={`material-symbols-outlined ${
                    buttonSize === 0 ? "text-base" : buttonSize === 2 ? "text-2xl" : "text-xl"
                  }`}
                >
                  arrow_upward
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ButtonStyleSelector;

