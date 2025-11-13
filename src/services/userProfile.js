/**
 * User Profile Service
 * Manages user profile information and preferences
 */

const STORAGE_KEY = 'chatai_user_profile';

class UserProfileService {
  constructor() {
    this.profile = this.loadProfile();
  }

  /**
   * Load user profile from storage
   * @returns {Object} - User profile object
   */
  loadProfile() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : this.getDefaultProfile();
    } catch (error) {
      console.error('Error loading user profile:', error);
      return this.getDefaultProfile();
    }
  }

  /**
   * Get default profile
   * @returns {Object} - Default profile
   */
  getDefaultProfile() {
    return {
      name: 'shinegun',
      preferences: {
        aiPersonality: 'helpful', // helpful, friendly, professional, casual
        responseStyle: 'balanced', // concise, balanced, detailed
        useNameInResponses: true,
      },
      personalInfo: {
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        language: navigator.language || 'en-US',
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  /**
   * Save profile to storage
   */
  saveProfile() {
    try {
      this.profile.updatedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.profile));
    } catch (error) {
      console.error('Error saving user profile:', error);
    }
  }

  /**
   * Get current profile
   * @returns {Object} - Current profile
   */
  getProfile() {
    return { ...this.profile };
  }

  /**
   * Update profile
   * @param {Object} updates - Profile updates
   */
  updateProfile(updates) {
    this.profile = {
      ...this.profile,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.saveProfile();
  }

  /**
   * Update user name
   * @param {string} name - User name
   */
  updateName(name) {
    this.profile.name = name;
    this.saveProfile();
  }

  /**
   * Update preferences
   * @param {Object} preferences - Preference updates
   */
  updatePreferences(preferences) {
    this.profile.preferences = {
      ...this.profile.preferences,
      ...preferences,
    };
    this.saveProfile();
  }

  /**
   * Get user name
   * @returns {string} - User name
   */
  getName() {
    return this.profile.name || 'User';
  }

  /**
   * Get AI system prompt with user context
   * @returns {string} - System prompt
   */
  getSystemPrompt() {
    const name = this.getName();
    const personality = this.profile.preferences.aiPersonality || 'helpful';
    const style = this.profile.preferences.responseStyle || 'balanced';
    const useName = this.profile.preferences.useNameInResponses !== false;

    let prompt = `You are a personal AI assistant. `;

    // Add personality
    switch (personality) {
      case 'friendly':
        prompt += `You are friendly, warm, and conversational. `;
        break;
      case 'professional':
        prompt += `You are professional, precise, and business-focused. `;
        break;
      case 'casual':
        prompt += `You are casual, relaxed, and easy-going. `;
        break;
      default:
        prompt += `You are helpful, knowledgeable, and supportive. `;
    }

    // Add response style
    switch (style) {
      case 'concise':
        prompt += `Keep your responses brief and to the point. `;
        break;
      case 'detailed':
        prompt += `Provide detailed and comprehensive responses. `;
        break;
      default:
        prompt += `Provide balanced responses with appropriate detail. `;
    }

    // Add user name context
    if (useName && name && name !== 'User') {
      prompt += `The user's name is ${name}. `;
      prompt += `You can address them by name when appropriate, but don't overuse it. `;
    }

    prompt += `Always be respectful, accurate, and helpful.`;

    return prompt;
  }
}

export default new UserProfileService();

