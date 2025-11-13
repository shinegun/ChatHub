import { useState, useEffect } from "react";
import { useSettings } from "../../contexts/SettingsContext";
import userProfileService from "../../services/userProfile";

const ProfileSettings = () => {
  const { settings } = useSettings();
  const [name, setName] = useState("");
  const [aiPersonality, setAiPersonality] = useState("helpful");
  const [responseStyle, setResponseStyle] = useState("balanced");
  const [useNameInResponses, setUseNameInResponses] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const profile = userProfileService.getProfile();
    setName(profile.name || "");
    setAiPersonality(profile.preferences?.aiPersonality || "helpful");
    setResponseStyle(profile.preferences?.responseStyle || "balanced");
    setUseNameInResponses(profile.preferences?.useNameInResponses !== false);
  }, []);

  const handleSave = () => {
    userProfileService.updateProfile({
      name: name.trim() || "User",
      preferences: {
        aiPersonality,
        responseStyle,
        useNameInResponses,
      },
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const getClasses = () => {
    if (settings.theme === "light") {
      return {
        label: "block text-sm font-semibold text-gray-700 mb-2",
        input: "w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-gray-900 focus:ring-2 focus:ring-primary focus:border-transparent transition",
        select: "w-full px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-gray-900 focus:ring-2 focus:ring-primary focus:border-transparent transition",
        checkbox: "w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary",
        checkboxLabel: "text-sm text-gray-700",
        saveButton: "px-6 py-2.5 text-sm font-semibold text-white bg-primary rounded-lg hover:bg-blue-700 interactive-element shadow-lg shadow-blue-500/20",
        card: "bg-white border border-gray-200 rounded-xl p-6 shadow-sm",
        title: "text-lg font-semibold text-gray-900 mb-4",
      };
    } else if (settings.theme === "black") {
      return {
        label: "block text-sm font-semibold text-gray-200 mb-2",
        input: "w-full px-4 py-2.5 border border-gray-700 rounded-lg bg-gray-900 text-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent transition",
        select: "w-full px-4 py-2.5 border border-gray-700 rounded-lg bg-gray-900 text-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent transition",
        checkbox: "w-4 h-4 text-primary border-gray-700 rounded focus:ring-primary bg-gray-900",
        checkboxLabel: "text-sm text-gray-200",
        saveButton: "px-6 py-2.5 text-sm font-semibold text-white bg-primary rounded-lg hover:bg-blue-700 interactive-element shadow-lg shadow-blue-500/20",
        card: "bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-sm",
        title: "text-lg font-semibold text-gray-100 mb-4",
      };
    } else {
      return {
        label: "block text-sm font-semibold text-gray-200 mb-2",
        input: "w-full px-4 py-2.5 border border-gray-600 rounded-lg bg-gray-800 text-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent transition",
        select: "w-full px-4 py-2.5 border border-gray-600 rounded-lg bg-gray-800 text-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent transition",
        checkbox: "w-4 h-4 text-primary border-gray-600 rounded focus:ring-primary bg-gray-800",
        checkboxLabel: "text-sm text-gray-200",
        saveButton: "px-6 py-2.5 text-sm font-semibold text-white bg-primary rounded-lg hover:bg-blue-700 interactive-element shadow-lg shadow-blue-500/20",
        card: "bg-gray-800/50 border border-gray-700 rounded-xl p-6 shadow-sm",
        title: "text-lg font-semibold text-white mb-4",
      };
    }
  };

  const classes = getClasses();

  return (
    <div className="space-y-8">
      {/* Personal Information */}
      <div className={classes.card}>
        <h3 className={classes.title}>Personal Information</h3>
        <div className="space-y-6">
          <div>
            <label htmlFor="name" className={classes.label}>
              Your Name
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className={classes.input}
            />
            <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
              The AI will remember and use this name in conversations
            </p>
          </div>
        </div>
      </div>

      {/* AI Preferences */}
      <div className={classes.card}>
        <h3 className={classes.title}>AI Assistant Preferences</h3>
        <div className="space-y-6">
          <div>
            <label htmlFor="personality" className={classes.label}>
              AI Personality
            </label>
            <select
              id="personality"
              value={aiPersonality}
              onChange={(e) => setAiPersonality(e.target.value)}
              className={classes.select}
            >
              <option value="helpful">Helpful - Knowledgeable and supportive</option>
              <option value="friendly">Friendly - Warm and conversational</option>
              <option value="professional">Professional - Precise and business-focused</option>
              <option value="casual">Casual - Relaxed and easy-going</option>
            </select>
          </div>

          <div>
            <label htmlFor="style" className={classes.label}>
              Response Style
            </label>
            <select
              id="style"
              value={responseStyle}
              onChange={(e) => setResponseStyle(e.target.value)}
              className={classes.select}
            >
              <option value="concise">Concise - Brief and to the point</option>
              <option value="balanced">Balanced - Appropriate detail</option>
              <option value="detailed">Detailed - Comprehensive responses</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <input
              id="useName"
              type="checkbox"
              checked={useNameInResponses}
              onChange={(e) => setUseNameInResponses(e.target.checked)}
              className={classes.checkbox}
            />
            <label htmlFor="useName" className={classes.checkboxLabel}>
              Use my name in AI responses
            </label>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className={classes.saveButton}
        >
          {saved ? "✓ Saved!" : "Save Profile"}
        </button>
      </div>
    </div>
  );
};

export default ProfileSettings;

