import { useState, useEffect } from "react";
import { useChat } from "../contexts/ChatContext";
import { useSettings } from "../contexts/SettingsContext";
import FolderDialog from "./FolderDialog";

const SidebarContent = ({ onSettingsClick }) => {
  const { settings } = useSettings();
  const {
    conversations,
    folders,
    activeConversationId,
    currentFolderId,
    createConversation,
    switchConversation,
    createFolder,
    deleteFolder,
    setCurrentFolderId,
  } = useChat();
  const [showFolderDialog, setShowFolderDialog] = useState(false);
  const [isCurrentProjectsOpen, setIsCurrentProjectsOpen] = useState(true);

  // Sync isCurrentProjectsOpen when currentFolderId changes externally (e.g., from switching conversations)
  useEffect(() => {
    // When a folder is selected, close Current Projects
    // When no folder is selected (null), don't automatically change Current Projects state
    if (currentFolderId !== null && currentFolderId !== undefined) {
      setIsCurrentProjectsOpen(false);
    }
    // When currentFolderId is null, we don't change isCurrentProjectsOpen
    // This allows users to have both closed if they want
  }, [currentFolderId]);

  const getSidebarClasses = () => {
    if (settings.theme === "light") {
      return {
        aside: "w-full h-full bg-white/90 backdrop-blur-sm p-3 flex flex-col rounded-3xl shadow-float-soft ring-1 ring-gray-200",
        title: "font-semibold text-lg text-gray-900",
        sectionTitle: "text-sm font-semibold text-gray-700",
        navItem: "text-sm text-gray-700 hover:bg-gray-100 transition-colors",
        navIcon: "text-gray-600",
        divider: "bg-gradient-to-r from-transparent via-gray-200 to-transparent",
        activeItem: "bg-primary text-white",
      };
    } else {
      return {
        aside: "w-full h-full sidebar-bg-dark p-3 flex flex-col rounded-3xl shadow-float-soft ring-1 ring-white/10",
        title: "font-semibold text-lg text-white",
        sectionTitle: "text-sm font-semibold text-gray-200",
        navItem: "text-sm text-gray-300 hover:bg-white/10 transition-colors",
        navIcon: "text-gray-400",
        divider: "bg-gradient-to-r from-transparent via-white/10 to-transparent",
        activeItem: "bg-primary text-white",
      };
    }
  };

  const classes = getSidebarClasses();

  const rootConversations = conversations.filter(conv => conv.folderId === null);
  
  // Get conversations for a specific folder
  const getFolderConversations = (folderId) => {
    return conversations.filter(conv => conv.folderId === folderId);
  };

  const handleNewChat = () => {
    // Create chat in the currently selected folder
    const id = createConversation({ 
      title: "New Chat",
      folderId: currentFolderId 
    });
    switchConversation(id);
  };

  const handleFolderClick = (folderId) => {
    // Toggle folder - if clicking the same folder, close it
    if (currentFolderId === folderId) {
      setCurrentFolderId(null);
      // Don't automatically open Current Projects - leave it in its current state
    } else {
      setCurrentFolderId(folderId);
      setIsCurrentProjectsOpen(false); // Close Current Projects when opening a folder
    }
  };

  const handleCurrentProjectsClick = () => {
    // Toggle "Current Projects"
    if (isCurrentProjectsOpen) {
      setIsCurrentProjectsOpen(false);
      setCurrentFolderId(null);
    } else {
      setIsCurrentProjectsOpen(true);
      setCurrentFolderId(null);
    }
  };

  return (
    <>
      <div className="flex items-center gap-2 mb-8 px-2 pt-2">
        <div className="flex gap-1.5">
          <span className="w-3 h-3 bg-red-500 rounded-full"></span>
          <span className="w-3 h-3 bg-yellow-500 rounded-full"></span>
          <span className="w-3 h-3 bg-green-500 rounded-full"></span>
        </div>
      </div>
      <div className="flex items-center justify-between mb-8 px-2">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-primary/30 rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
            </svg>
          </div>
          <span className={classes.title}>ChatHub</span>
        </div>
        <button className={`p-2 rounded-xl transition-colors ${
          settings.theme === "light" ? "hover:bg-gray-100" : "hover:bg-white/10"
        }`}>
          <span className={`material-symbols-outlined text-xl ${classes.navIcon}`}>edit_square</span>
        </button>
      </div>
      <nav className="flex-grow space-y-1.5 px-1 overflow-y-auto">
        {/* Current Projects / Root Folder */}
        <div className="space-y-1">
          <button
            onClick={handleCurrentProjectsClick}
            className="w-full flex items-center gap-1.5 px-3 py-2 hover:bg-white/10 transition-colors"
          >
            <span className={`material-symbols-outlined text-base ${classes.navIcon}`}>
              {isCurrentProjectsOpen ? "arrow_drop_down" : "arrow_right"}
            </span>
            <span className={`material-symbols-outlined text-base ${classes.navIcon}`}>folder</span>
            <span className={classes.sectionTitle}>Current Projects</span>
          </button>
          {isCurrentProjectsOpen && currentFolderId === null && (
            <div className="pl-7 space-y-1">
              {rootConversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => switchConversation(conv.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${
                    activeConversationId === conv.id
                      ? classes.activeItem
                      : classes.navItem
                  }`}
                >
                  <span className="material-symbols-outlined text-base">chat_bubble</span>
                  <span className="truncate">{conv.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Folders */}
        {folders.map((folder) => (
          <div key={folder.id} className="space-y-1 mt-2">
            <button
              onClick={() => handleFolderClick(folder.id)}
              className="w-full flex items-center gap-1.5 px-3 py-2 hover:bg-white/10 transition-colors"
            >
              <span className={`material-symbols-outlined text-base ${classes.navIcon}`}>
                {currentFolderId === folder.id ? "arrow_drop_down" : "arrow_right"}
              </span>
              <span className={`material-symbols-outlined text-base`} style={{ color: folder.color }}>
                folder
              </span>
              <span className={classes.sectionTitle}>{folder.name}</span>
            </button>
            {currentFolderId === folder.id && (
              <div className="pl-7 space-y-1">
                {getFolderConversations(folder.id).map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => switchConversation(conv.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-colors ${
                      activeConversationId === conv.id
                        ? classes.activeItem
                        : classes.navItem
                    }`}
                  >
                    <span className="material-symbols-outlined text-base">chat_bubble</span>
                    <span className="truncate">{conv.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {/* New Chat and New Folder Buttons */}
        <div className="space-y-1 mt-4">
          <button
            onClick={handleNewChat}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl ${classes.navItem}`}
          >
            <span className={`material-symbols-outlined text-base ${classes.navIcon}`}>add</span>
            <span>New Chat</span>
          </button>
          <button
            onClick={() => setShowFolderDialog(true)}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl ${classes.navItem}`}
          >
            <span className={`material-symbols-outlined text-base ${classes.navIcon}`}>create_new_folder</span>
            <span>New Folder</span>
          </button>
        </div>
      </nav>
      <FolderDialog
        isOpen={showFolderDialog}
        onClose={() => setShowFolderDialog(false)}
        parentId={currentFolderId}
      />
      <div className="mt-auto px-1 pb-1">
        <button
          onClick={onSettingsClick}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl ${classes.navItem}`}
        >
          <span className={`material-symbols-outlined text-base ${classes.navIcon}`}>settings</span>
          <span>Settings</span>
        </button>
        <div className={`${classes.divider} h-px my-2`}></div>
        <a className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${classes.navItem}`} href="#">
          <img alt="User avatar" className="w-7 h-7 rounded-full" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDfqbugENixvs2muNhW3s1Z-KdSw8SPW0Ree_O19Rd5JYadVt6AoTlNT7S3Zn3SOwEPTUQaB2ybdR9ftwsSS452Ay2ddCTmxTpcRP_UwKgQpKb7Nwqf0w-EZ9GcbM8Y4tiF69dtoR6hsn8q4ZMeEDTAKEIrTqWJxhRZ-yXpfq6WzoTpqdRHe13cTvhUGSfrYGzmsaOkLZq1p98TtnO4y5B7326useuXFuShUxgd-97Mk7R5OPn43ffX4Z68mSL7ORxVlxJGNVyXHQHC" />
          <span>John Doe</span>
          <span className={`material-symbols-outlined ml-auto text-base ${classes.navIcon}`}>more_horiz</span>
        </a>
      </div>
    </>
  );
};

export default SidebarContent;

