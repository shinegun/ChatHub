# ChatHub Development Documentation

This document records all development steps, features added, and bug fixes for the ChatHub project.

## Table of Contents
- [Documentation Updates](#documentation-updates)
- [Features Added](#features-added)
- [Bug Fixes](#bug-fixes)
- [Code Improvements](#code-improvements)
- [Dependencies Added](#dependencies-added)

---

## Documentation Updates

### README.md Restructure
**Date**: Development Session
**Changes**:
- Moved all setup/installation instructions to `SETUP.md`
- Restructured `README.md` to focus on features and capabilities
- Added Mac Terminal-specific instructions
- Added Node.js installation guide for users who don't have it installed
- Added troubleshooting section

### SETUP.md Enhancement
**Date**: Development Session
**Changes**:
- Added comprehensive installation steps
- Added Mac Terminal navigation instructions
- Added Node.js installation guide (Homebrew and direct download methods)
- Added detailed network troubleshooting section
- Added Ethernet vs Wi-Fi network configuration guide
- Added API connection troubleshooting
- Expanded troubleshooting section with common issues

---

## Features Added

### 1. Auto-Scroll Functionality
**Date**: Development Session
**Description**: Added intelligent auto-scroll feature that automatically scrolls to the bottom when new messages arrive.

**Features**:
- Automatically scrolls to bottom when new messages are added
- Smart detection: Only auto-scrolls if user is near the bottom (within 200px)
- Respects user scrolling: If user scrolls up to read old messages, auto-scroll is disabled
- Auto-resume: When user scrolls back down near bottom, auto-scroll resumes
- Smooth scrolling for regular messages
- Instant scrolling for streaming messages (better performance)
- Initial load handling: Scrolls to bottom on page load if messages exist

**Implementation**:
- Added scroll detection logic in `Chat.jsx`
- Tracks user scroll position and direction
- Uses refs to manage scroll state
- Implements threshold-based detection (200px from bottom)

### 2. Streaming Cursor Indicator
**Date**: Development Session
**Description**: Added visual cursor indicator that appears at the end of streaming messages.

**Features**:
- Blinking cursor (▊) appears at the end of streaming text
- Automatically positioned at the last paragraph of the message
- Theme-aware colors (dark cursor on light theme, light cursor on dark theme)
- Automatically removed when streaming completes
- Smooth animation (1s pulse)

**Implementation**:
- Uses `useEffect` hook to manage cursor lifecycle
- DOM manipulation to append cursor to last paragraph
- Multiple timing attempts to ensure DOM is ready
- Proper cleanup on unmount and when streaming stops

### 3. Message Animations and Smooth Transitions
**Date**: Development Session
**Description**: Added fade-in animations and smooth transitions for all chat messages.

**Features**:
- **Fade-in Animation**: Messages fade in smoothly when they appear
- **Slide Animation**: User messages slide in from the right, AI messages from the left
- **Staggered Animation**: First 5 messages have staggered delays for elegant appearance
- **Smooth Transitions**: All message elements have smooth 0.4s transitions
- **Hover Effects**: Message bubbles have subtle hover effects (lift and shadow)
- **Avatar Animations**: User avatars have scale animation on hover

**Animation Details**:
- Duration: 0.4s with cubic-bezier easing for smooth motion
- User messages: Slide from right (20px) + fade in
- AI messages: Slide from left (-20px) + fade in
- Stagger delay: 50ms per message for first 5 messages
- Hover: 2px lift with enhanced shadow

**Implementation**:
- Added CSS keyframe animations (`fadeInUp`, `slideInRight`, `slideInLeft`)
- Used React state (`isVisible`) to trigger animations on mount
- Applied inline styles for precise control over timing and easing
- Added `message-bubble` class for hover transitions
- Index-based stagger delays for initial message load

**Files Modified**:
- `src/index.css` (added animation keyframes and classes)
- `src/components/Message.jsx` (added animation state and styles)
- `src/components/Chat.jsx` (added index prop for stagger effect)

### 4. Text Document Support for Non-Vision Models
**Date**: Development Session
**Description**: Added support for text-based document uploads (`.txt`, `.pdf`, `.doc`, `.docx`) for models that don't support images.

**Features**:
- Non-vision models (like `gpt-oss`) can now accept text documents
- Text extraction from `.txt` files
- Helpful error messages for unsupported formats (PDF, Word docs need additional libraries)
- File input automatically filters to show only supported file types based on model
- Extracted text is appended to the message automatically

**Implementation**:
- Added `extractTextFromDocument()` function in `MessageInput.jsx`
- File input `accept` attribute changes based on model capabilities
- Document text is extracted and combined with message text before sending

**Files Modified**:
- `src/components/MessageInput.jsx`

### 5. Error Popup Notifications
**Date**: Development Session
**Description**: Replaced browser alerts with styled toast notifications for better UX.

**Features**:
- Beautiful toast notifications that appear at the top center of screen
- Theme-aware styling (red error colors)
- Auto-dismisses after 5 seconds
- Manual close button (X icon)
- Smooth slide-down animation
- High z-index (9999) to appear above all content

**Use Cases**:
- Shows error when trying to attach images to non-vision models
- Validates file types on selection
- Prevents image paste for non-vision models

**Implementation**:
- Added `errorMessage` state in `MessageInput.jsx`
- Created toast notification component with animations
- Added `slideDown` CSS animation
- Integrated with file validation logic

**Files Modified**:
- `src/components/MessageInput.jsx`
- `src/index.css` (added slideDown animation)

### 6. Image Thumbnails in Input Box
**Date**: Development Session
**Description**: Added image thumbnail previews in the file attachment area.

**Features**:
- Small thumbnails (48x48px) appear when images are attached
- Works for both file selection and clipboard paste
- Close button on each thumbnail to remove files
- Non-image files still show icon and filename
- Preview URLs are generated using FileReader API

**Implementation**:
- Added `imagePreviews` state to store preview URLs
- Generate previews when files are selected or pasted
- Clean up preview URLs when files are removed
- Display thumbnails in attached files preview section

**Files Modified**:
- `src/components/MessageInput.jsx`

### 7. Image Thumbnails in Chat Messages
**Date**: Development Session
**Description**: Display image thumbnails in chat messages, positioned outside and above message bubbles.

**Features**:
- Images appear outside the message bubble (not inside)
- Larger thumbnails (300x300px max) with rounded corners and shadow
- If only images (no text): Only images shown, no message bubble
- If images + text: Images on top, blue message bubble below with text
- Images are stored as data URLs in message metadata
- Thumbnails persist across page refreshes

**Implementation**:
- Store image preview URLs in message metadata
- Pass `imagePreviews` through `sendMessage` options
- Display images conditionally based on text presence
- Layout uses `flex-col` to stack images above message bubble

**Files Modified**:
- `src/components/Message.jsx`
- `src/contexts/ChatContext.jsx`
- `src/components/MessageInput.jsx`

---

## Bug Fixes

### 1. API Connection Issue
**Date**: Development Session
**Problem**: API server at `http://10.5.0.2:1234` was not reachable from laptop.

**Root Cause**: 
- The IP `10.5.0.2` was from NordVPN (NordLynx adapter), not the actual Ethernet connection
- Laptop was on Wi-Fi network (`192.168.68.x`) while API server was on different network segment

**Solution**:
- Identified correct Ethernet adapter IP: `192.168.68.59`
- Updated `.env` file with correct API URL: `VITE_API_URL=http://192.168.68.59:1234`
- Updated default in `api.js` to use Ethernet IP instead of VPN IP

**Files Modified**:
- `.env` (created)
- `src/services/api.js`

### 2. Auto-Scroll Interruption
**Date**: Development Session
**Problem**: Auto-scroll was interrupting users when they scrolled up to read old messages.

**Root Cause**: 
- Auto-scroll logic was too aggressive
- Didn't properly detect when user had manually scrolled up

**Solution**:
- Improved scroll detection to track scroll direction
- Added `userScrolledUpRef` to track when user scrolls up
- Only auto-scrolls when user is near bottom AND hasn't scrolled up
- Increased threshold to 200px and timeout to 1 second
- Auto-resets when user scrolls back down near bottom

**Files Modified**:
- `src/components/Chat.jsx`

### 3. Streaming Cursor Not Visible
**Date**: Development Session
**Problem**: Streaming cursor was not appearing at all during message streaming.

**Root Cause**: 
- Cursor was too small (0.5px width)
- Timing issues with DOM updates
- Cursor positioning was incorrect

**Solution**:
- Increased cursor size to 3px width, 1.2em height
- Added text fallback character (▊) for visibility
- Added multiple timing attempts (setTimeout, requestAnimationFrame)
- Used inline styles with `!important` to ensure visibility
- Improved DOM element detection

**Files Modified**:
- `src/components/Message.jsx`

### 4. Streaming Cursor Position
**Date**: Development Session
**Problem**: Cursor appeared at the end of the entire chat container instead of at the end of the streaming message.

**Root Cause**: 
- Cursor was placed after ReactMarkdown component, not inline with text
- ReactMarkdown renders block-level elements, so cursor appeared on new line

**Solution**:
- Changed approach to append cursor directly to last paragraph element
- Used DOM manipulation with `useEffect` to find and append to last paragraph
- Added proper cleanup and timing logic

**Files Modified**:
- `src/components/Message.jsx`

### 5. Streaming Cursor Persisting After Completion
**Date**: Development Session
**Problem**: Streaming cursor remained visible after message streaming completed.

**Root Cause**: 
- Message object was being mutated instead of creating new object
- React didn't detect the change, so component didn't re-render
- `streaming: false` flag wasn't properly updating

**Solution**:
- Changed to create new message object instead of mutating
- Explicitly set `streaming: false` in metadata
- Call `loadConversations()` immediately to trigger re-render
- Changed streaming check to `=== true` for explicit comparison

**Files Modified**:
- `src/contexts/ChatContext.jsx`
- `src/components/Message.jsx`

### 6. `<br>` Tags Breaking Tables
**Date**: Development Session
**Problem**: Converting `<br>` tags to line breaks was breaking table structures in markdown.

**Root Cause**: 
- ReactMarkdown doesn't render raw HTML by default
- Converting `<br>` to `\n\n` created paragraph breaks that broke table cells

**Solution**:
- Installed `rehype-raw` package to enable HTML rendering
- Added `rehypeRaw` to ReactMarkdown plugins
- Removed preprocessing that converted `<br>` tags
- Now `<br>` tags render as proper HTML line breaks within table cells

**Files Modified**:
- `src/components/Message.jsx`
- `package.json` (added rehype-raw dependency)

### 7. File Extension Error
**Date**: Development Session
**Problem**: Vite error: "Failed to parse source for import analysis because the content contains invalid JS syntax."

**Root Cause**: 
- Created `markdownComponents.js` file with JSX syntax
- Vite requires `.jsx` extension for files containing JSX

**Solution**:
- Renamed file from `.js` to `.jsx`
- Updated import statement in `Message.jsx`

**Files Modified**:
- `src/utils/markdownComponents.js` → `src/utils/markdownComponents.jsx`
- `src/components/Message.jsx` (updated import)

### 8. Model Unloading Errors
**Date**: Development Session
**Problem**: API was throwing errors when trying to unload models during model switching.

**Root Cause**: 
- API doesn't support model unloading endpoints
- Error: "Unexpected endpoint or method. (POST /v1/models/unload)"
- Model switching was being blocked by unload attempts

**Solution**:
- Made model unloading optional and fail gracefully
- Check response body for error messages before considering endpoint successful
- Changed from `await` to fire-and-forget pattern (doesn't block model switching)
- Added silent error handling with informational logs only
- Model switching continues even if unloading fails

**Files Modified**:
- `src/services/api.js` (updated `unloadModel()` method)
- `src/contexts/ChatContext.jsx` (updated `switchModel()` and `loadModels()`)

### 9. Image-Only Message Handling
**Date**: Development Session
**Problem**: Sending messages with only images (no text) caused API errors: "Message is required and must be a string".

**Root Cause**: 
- API validation required message text even when images were attached
- Empty string was being rejected

**Solution**:
- Updated API validation to allow empty messages when attachments are present
- Automatically adds default prompt "Please analyze this image." when only images are sent
- Message text is optional when images are attached
- Validation now checks: message must be string, but can be empty if attachments exist

**Files Modified**:
- `src/services/api.js` (updated `chatCompletion()` and `streamChatCompletion()`)
- `src/components/MessageInput.jsx` (allows empty message when images attached)

---

## Code Improvements

### 1. Code Simplification - Markdown Components
**Date**: Development Session
**Description**: Refactored repetitive markdown component definitions into a reusable utility module.

**Before**: 
- `Message.jsx` had ~298 lines with repetitive component definitions
- Each component had duplicate theme logic
- Hard to maintain and update

**After**:
- Created `src/utils/markdownComponents.jsx` utility module
- Reduced `Message.jsx` to ~153 lines (49% reduction)
- Centralized theme-aware styling logic
- Created helper functions: `getTextColor()`, `getBorderColor()`, `getBgColor()`
- Created factory function: `createThemedComponent()`
- Main function: `createMarkdownComponents()` generates all components

**Benefits**:
- Easier maintenance: Update theme colors in one place
- Better organization: Markdown logic separated from component logic
- Reusability: Utility functions can be used elsewhere
- Readability: Message component is more focused

**Files Created**:
- `src/utils/markdownComponents.jsx`

**Files Modified**:
- `src/components/Message.jsx`

### 2. Removed OCR Functionality
**Date**: Development Session
**Description**: Removed OCR (Optical Character Recognition) feature and replaced with text document support.

**Changes**:
- Removed `ocrService` import and usage
- Removed `extractTextFromImage()` function
- Removed all OCR-related code and state
- Simplified file handling to focus on text documents for non-vision models
- OCR service file (`src/services/ocr.js`) remains in codebase but unused

**Reason**: 
- OCR implementation had issues with Web Workers and data cloning
- Decided to focus on text document support instead
- Can be re-implemented later if needed

**Files Modified**:
- `src/components/MessageInput.jsx` (removed OCR code)

### 3. Improved File Handling and Validation
**Date**: Development Session
**Description**: Enhanced file handling with better validation and user feedback.

**Improvements**:
- File input `accept` attribute changes based on model capabilities
- Immediate validation when files are selected (not just on submit)
- Images are filtered out for non-vision models at selection time
- Better error messages for unsupported file types
- Clipboard paste validation for images

**Files Modified**:
- `src/components/MessageInput.jsx`

---

## Dependencies Added

### rehype-raw
**Date**: Development Session
**Version**: Latest
**Purpose**: Enable HTML rendering in ReactMarkdown (for `<br>` tags in tables)
**Installation**: `npm install rehype-raw`
**Usage**: Added to `rehypePlugins` in ReactMarkdown component

---

## Development Notes

### Network Configuration
- **Laptop Network**: Wi-Fi on `192.168.68.x` subnet
- **API Server Network**: Ethernet on `192.168.68.59`
- **Issue**: VPN adapter (`10.5.0.2`) was initially used, causing connection failures
- **Solution**: Use Ethernet adapter IP for API connection

### Theme Support
- All markdown components support three themes: `light`, `dark`, `black`
- Theme-aware colors for text, borders, and backgrounds
- Consistent styling across all markdown elements

### Performance Considerations
- Auto-scroll uses smooth scrolling for better UX
- Streaming cursor uses instant updates for real-time feel
- Multiple timing attempts ensure DOM is ready before manipulation

---

## Future Enhancements

### Planned Features
- [x] Animation improvements for chat messages ✅
- [ ] Additional markdown extensions
- [ ] Enhanced streaming indicators
- [ ] Better error handling and user feedback
- [ ] Typing indicators
- [ ] Message reaction animations

---

## Changelog Summary

### Session Highlights
1. ✅ Documentation restructured and enhanced
2. ✅ Auto-scroll feature implemented
3. ✅ Streaming cursor indicator added
4. ✅ Message animations and smooth transitions added
5. ✅ Multiple bug fixes applied
6. ✅ Code simplified and refactored
7. ✅ Network configuration issues resolved
8. ✅ HTML rendering support added
9. ✅ Text document support for non-vision models
10. ✅ Error popup notifications system
11. ✅ Image thumbnails in input box and chat messages
12. ✅ Model unloading errors fixed
13. ✅ Image-only message handling fixed

---

*Last Updated: Development Session - Image Thumbnails & Document Support*

