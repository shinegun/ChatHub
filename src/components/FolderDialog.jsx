import { useState } from "react";
import { useChat } from "../contexts/ChatContext";
import { useSettings } from "../contexts/SettingsContext";

const FolderDialog = ({ isOpen, onClose, parentId = null }) => {
  const { createFolder } = useChat();
  const { settings } = useSettings();
  const [folderName, setFolderName] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (folderName.trim()) {
      createFolder({ name: folderName.trim(), parentId });
      setFolderName("");
      onClose();
    }
  };

  const getDialogClasses = () => {
    if (settings.theme === "light") {
      return {
        overlay: "fixed inset-0 bg-black/50 z-50 flex items-center justify-center",
        dialog: "bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md",
        title: "text-xl font-bold text-gray-900 mb-4",
        input: "w-full border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:ring-primary focus:border-primary",
        button: "px-6 py-2.5 text-sm font-semibold rounded-lg transition-colors",
        cancel: "text-gray-700 bg-gray-100 hover:bg-gray-200",
        create: "text-white bg-primary hover:bg-blue-700",
      };
    } else {
      return {
        overlay: "fixed inset-0 bg-black/70 z-50 flex items-center justify-center",
        dialog: "bg-gray-800 rounded-2xl shadow-2xl p-6 w-full max-w-md",
        title: "text-xl font-bold text-white mb-4",
        input: "w-full border border-gray-600 bg-gray-700 text-gray-100 rounded-lg px-4 py-2 focus:ring-primary focus:border-primary",
        button: "px-6 py-2.5 text-sm font-semibold rounded-lg transition-colors",
        cancel: "text-gray-300 bg-gray-700 hover:bg-gray-600",
        create: "text-white bg-primary hover:bg-blue-700",
      };
    }
  };

  const classes = getDialogClasses();

  return (
    <div className={classes.overlay} onClick={onClose}>
      <div className={classes.dialog} onClick={(e) => e.stopPropagation()}>
        <h2 className={classes.title}>Create New Folder</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            placeholder="Folder name"
            className={classes.input}
            autoFocus
          />
          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className={`${classes.button} ${classes.cancel}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`${classes.button} ${classes.create}`}
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FolderDialog;

