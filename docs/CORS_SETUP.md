# CORS Configuration Guide

## Problem
Your API server needs to send CORS (Cross-Origin Resource Sharing) headers to allow the React frontend to make requests.

## Required CORS Headers

Your server needs to respond to **OPTIONS** (preflight) requests and **all other requests** with these headers:

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Max-Age: 86400
```

## Server-Side Fix

### For Python (Flask/FastAPI)

**Flask:**
```python
from flask import Flask
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes
```

**FastAPI:**
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### For Node.js (Express)

```javascript
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());  // Enable CORS for all routes

// Or configure manually:
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});
```

### Manual CORS Headers (Any Framework)

For each endpoint, ensure:
1. **OPTIONS requests** return immediately with CORS headers (no validation)
2. **All other requests** include CORS headers in the response

Example:
```python
@app.route('/v1/chat/completions', methods=['OPTIONS', 'POST'])
def chat_completions():
    # Handle preflight
    if request.method == 'OPTIONS':
        response = make_response()
        response.headers['Access-Control-Allow-Origin'] = '*'
        response.headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS'
        response.headers['Access-Control-Allow-Headers'] = 'Content-Type'
        return response
    
    # Handle actual POST request
    # ... your chat logic here ...
    response = make_response(jsonify(result))
    response.headers['Access-Control-Allow-Origin'] = '*'
    return response
```

## Testing CORS

You can test if CORS is working by checking the response headers:

```bash
curl -X OPTIONS http://10.5.0.2:1234/v1/chat/completions \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type" \
  -v
```

You should see `Access-Control-Allow-Origin` in the response headers.

## Security Note

For production, replace `*` with your specific frontend URL:
```
Access-Control-Allow-Origin: http://localhost:5173
```

Or for multiple origins:
```
Access-Control-Allow-Origin: http://localhost:5173, https://yourdomain.com
```

