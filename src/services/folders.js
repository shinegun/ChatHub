/**
 * Folder Service
 * Manages folder structure and organization
 */

const STORAGE_KEY = 'chatai_folders';

class FolderService {
  constructor() {
    this.folders = this.loadFolders();
  }

  /**
   * Load folders from storage
   * @returns {Object} - Folders map
   */
  loadFolders() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch (error) {
      console.error('Error loading folders:', error);
      return {};
    }
  }

  /**
   * Save folders to storage
   */
  saveFolders() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.folders));
    } catch (error) {
      console.error('Error saving folders:', error);
    }
  }

  /**
   * Create a new folder
   * @param {Object} params - Folder parameters
   * @returns {string} - Folder ID
   */
  createFolder({ name, parentId = null, color = null }) {
    const id = `folder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const folder = {
      id,
      name,
      parentId,
      createdAt: new Date().toISOString(),
      color: color || this.getRandomColor(),
    };

    this.folders[id] = folder;
    this.saveFolders();
    return id;
  }

  /**
   * Get a folder by ID
   * @param {string} folderId - Folder ID
   * @returns {Object|null} - Folder object
   */
  getFolder(folderId) {
    return this.folders[folderId] || null;
  }

  /**
   * Get all folders
   * @param {string|null} parentId - Filter by parent ID
   * @returns {Array} - List of folders
   */
  getAllFolders(parentId = null) {
    const folders = Object.values(this.folders);
    return folders.filter(folder => folder.parentId === parentId);
  }

  /**
   * Get folder hierarchy (with children)
   * @param {string|null} parentId - Parent folder ID
   * @returns {Array} - Folders with children
   */
  getFolderHierarchy(parentId = null) {
    const folders = this.getAllFolders(parentId);
    return folders.map(folder => ({
      ...folder,
      children: this.getFolderHierarchy(folder.id),
    }));
  }

  /**
   * Update folder
   * @param {string} folderId - Folder ID
   * @param {Object} updates - Updates to apply
   */
  updateFolder(folderId, updates) {
    const folder = this.folders[folderId];
    if (!folder) return;

    Object.assign(folder, updates);
    this.saveFolders();
  }

  /**
   * Delete a folder
   * @param {string} folderId - Folder ID
   */
  deleteFolder(folderId) {
    // Move children to parent
    const folder = this.folders[folderId];
    if (folder) {
      const children = this.getAllFolders(folderId);
      children.forEach(child => {
        child.parentId = folder.parentId;
      });
    }

    delete this.folders[folderId];
    this.saveFolders();
  }

  /**
   * Get random color for folder
   * @returns {string} - Color hex code
   */
  getRandomColor() {
    const colors = [
      '#3B82F6', // Blue
      '#10B981', // Green
      '#F59E0B', // Amber
      '#EF4444', // Red
      '#8B5CF6', // Purple
      '#EC4899', // Pink
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }
}

export default new FolderService();

