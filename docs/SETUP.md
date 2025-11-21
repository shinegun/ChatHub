# ChatHub Setup Guide

## Overview
ChatHub is a personal AI interface with local API integration, conversation memory, RAG capabilities, and folder organization.

## Prerequisites
- Node.js 18+ installed
- Local AI API server running (see API Requirements below)

## Installation

### Step 1: Install Node.js (if not already installed)

If you see `zsh: command not found: npm`, you need to install Node.js first.

**Option 1: Using Homebrew (Recommended for Mac)**
1. Install Homebrew (if you don't have it):
   ```bash
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   ```
2. Install Node.js:
   ```bash
   brew install node
   ```
3. Verify installation:
   ```bash
   node --version
   npm --version
   ```

**Option 2: Download from Official Website**
1. Go to [nodejs.org](https://nodejs.org/)
2. Download the LTS version for your operating system
3. Run the installer and follow the instructions
4. Restart Terminal after installation
5. Verify installation:
   ```bash
   node --version
   npm --version
   ```

### Step 2: Navigate to Project Directory

**On Mac Terminal:**
1. **Open Terminal**
   - Press `Cmd + Space` to open Spotlight
   - Type "Terminal" and press Enter
   - Or go to Applications → Utilities → Terminal

2. **Navigate to the project directory**
   ```bash
   cd "/Users/aqilnazri/Library/CloudStorage/OneDrive-ThePennsylvaniaStateUniversity/Documents/Aqil's Penn State/2025 Fall/Github Project/ChatAI_1"
   ```
   
   *Tip: You can also drag the project folder into the Terminal window to automatically paste the path.*

**On Windows:**
```bash
cd "C:\path\to\ChatAI_1"
```

**On Linux:**
```bash
cd /path/to/ChatAI_1
```

### Step 3: Install Dependencies

```bash
npm install
```

This will install all required packages including React, Vite, Tailwind CSS, and other dependencies.

### Step 4: Configure API URL (Optional)

If you have a local AI API server, configure the connection:

1. Create a `.env` file in the project root (if it doesn't exist)
2. Add your API URL:
   ```env
   VITE_API_URL=http://localhost:8000
   ```
   Replace `http://localhost:8000` with your actual API server URL.

### Step 5: Start Development Server

```bash
npm run dev
```

The application will start and you'll see a local URL (typically `http://localhost:5173`) in your terminal.

### Step 6: Open in Browser

- **Mac**: Press `Cmd + Click` on the URL in Terminal to open it in your browser
- **Windows/Linux**: Copy the URL and paste it into your browser's address bar
- Or manually navigate to the URL shown in the terminal

### Step 7: Stop the Server

When you're done, press `Ctrl + C` in the Terminal to stop the development server.

## Other Available Commands

- **Build for production**
  ```bash
  npm run build
  ```
  Creates an optimized production build in the `dist` folder.

- **Preview production build**
  ```bash
  npm run preview
  ```
  Preview the production build locally before deploying.

- **Run linter**
  ```bash
  npm run lint
  ```
  Check code for linting errors.

## API Requirements

Your local API server should implement the following endpoints:

### 1. Health Check
```
GET /api/health
Returns: 200 OK if server is running
```

### 2. Get Available Models
```
GET /api/models
Returns: JSON array of model names
Example: ["gpt-4", "gpt-3.5-turbo", "claude-3"]
```

### 3. Chat Completion
```
POST /api/chat
Body: {
  "message": "user message",
  "history": [
    {"role": "user", "content": "..."},
    {"role": "assistant", "content": "..."}
  ],
  "options": {
    "model": "gpt-4",
    "temperature": 0.7,
    "max_tokens": 2000
  },
  "rag_context": ["context chunk 1", "context chunk 2"]
}
Returns: {
  "content": "AI response text",
  "model": "gpt-4",
  "tokens": 150
}
```

### 4. Stream Chat Completion (Optional)
```
POST /api/chat/stream
Body: Same as /api/chat
Returns: Server-Sent Events (SSE) stream
Format: data: {"content": "chunk"}
```

## Testing

1. **Test API Connection**
   - Check connection status in header
   - Should show "● Connected" when API is available

2. **Test Chat**
   - Create a new conversation
   - Send a message
   - Verify AI response appears

3. **Test Memory**
   - Send multiple messages
   - Refresh page
   - Verify conversation persists

4. **Test Folders**
   - Create a new folder
   - Create conversation in folder
   - Verify organization

5. **Test RAG**
   - Add documents to RAG system
   - Enable RAG for conversation
   - Verify context is used in responses

## Troubleshooting

### "command not found: npm"
- Node.js is not installed. Follow the [Installing Node.js](#step-1-install-nodejs-if-not-already-installed) section above.
- After installing, you may need to restart Terminal or run:
  ```bash
  source ~/.zshrc
  ```

### "command not found: node"
- Node.js is not installed or not in your PATH. Install Node.js using one of the methods above.

### Port already in use
- If port 5173 is already in use, Vite will automatically try the next available port (5174, 5175, etc.)
- Check the terminal output for the actual URL to use

### API Not Connecting

**Step 1: Verify Network Connectivity**

If you can't ping or connect to your API server (e.g., `10.5.0.2:1234`), check the following:

1. **Check if devices are on the same network:**
   ```bash
   # On Mac/Linux, check your IP address:
   ifconfig | grep "inet "
   
   # On Windows:
   ipconfig
   ```
   - Your laptop IP: Should be something like `192.168.x.x` or `10.x.x.x`
   - API server IP: `10.5.0.2`
   - **If they're on different subnets (e.g., `192.168.x.x` vs `10.5.0.x`), they can't communicate directly**

2. **Test HTTP connectivity (ping might be blocked):**
   ```bash
   curl -v --connect-timeout 5 http://10.5.0.2:1234
   ```
   - If this times out, the devices are not on the same network or the server isn't accessible

**Step 2: Solutions for Network Issues**

**Option A: Ethernet vs Wi-Fi (Different Subnets)**

If your API server is on Ethernet (`10.5.0.2`) and your laptop is on Wi-Fi (`192.168.68.x`), they're on different network segments. Here are solutions:

1. **Connect laptop to Ethernet too:**
   - Plug your laptop into the same Ethernet network as the API server
   - This will put both devices on the same subnet

2. **Connect API server to Wi-Fi:**
   - If possible, connect the API server device to the same Wi-Fi network as your laptop
   - Update the API URL to the Wi-Fi IP address of the server

3. **University/Enterprise Networks:**
   - If you're on a university or enterprise network, Ethernet and Wi-Fi may be on different VLANs
   - Contact IT to request network access or VLAN configuration
   - Or use a router/switch to create your own local network

4. **Use a Router/Bridge:**
   - Connect both devices to a small router/switch
   - This creates a local network where both devices can communicate

**Option B: If API server is on a different machine/VM**
- Ensure the API server is bound to `0.0.0.0` (all interfaces), not just `127.0.0.1` or `localhost`
- Check the API server configuration to allow external connections
- Example: If using Python Flask/FastAPI, use `app.run(host='0.0.0.0', port=1234)`

**Option C: Use port forwarding or VPN**
- Set up port forwarding on your router
- Or use a VPN to connect both devices to the same network
- For university networks, check if VPN services are available

**Option D: If API server is on the same machine**
- Use `http://localhost:1234` or `http://127.0.0.1:1234` instead of the IP address

**Step 3: Verify API Server Configuration**

1. **Check if API server is running:**
   - On the machine running the API server, verify it's listening on the correct port:
     ```bash
     # On Mac/Linux:
     lsof -i :1234
     # or
     netstat -an | grep 1234
     
     # On Windows:
     netstat -an | findstr 1234
     ```

2. **Check firewall settings:**
   - Ensure port 1234 is not blocked by firewall
   - On Mac: System Settings → Network → Firewall
   - On Windows: Windows Defender Firewall
   - On Linux: Check iptables/ufw rules

3. **Verify API server binding:**
   - The server must bind to `0.0.0.0` to accept connections from other devices
   - If it's bound to `127.0.0.1` or `localhost`, it will only accept local connections

**Step 4: Update Configuration**

Once connectivity is established:

1. Update `.env` file with the correct API URL:
   ```env
   VITE_API_URL=http://10.5.0.2:1234
   ```
   Or if on the same machine:
   ```env
   VITE_API_URL=http://localhost:1234
   ```

2. Restart the development server:
   ```bash
   # Stop with Ctrl+C, then:
   npm run dev
   ```

**Step 5: Check Browser Console**
- Open browser Developer Tools (F12 or Cmd+Option+I)
- Check Console tab for CORS errors
- Check Network tab to see if requests are being made
- If you see CORS errors, ensure your API server allows requests from `http://localhost:5173`

### Conversations Not Saving
- Check browser localStorage is enabled
- Check browser console for errors
- Verify sufficient storage space

### RAG Not Working
- Ensure documents are added to RAG system
- Check RAG is enabled for conversation
- Verify embedding generation is working
