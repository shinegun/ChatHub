# Markdown Rendering Setup

## Installation

To enable markdown rendering in chat messages, you need to install the required packages:

```bash
npm install react-markdown remark-gfm
```

## What's Included

The Message component now renders:
- **Bold text** (`**text**`)
- **Italic text** (`*text*`)
- **Headings** (`# H1`, `## H2`, `### H3`)
- **Lists** (ordered and unordered)
- **Tables** (with pipes and dashes)
- **Code blocks** (inline and block)
- **Blockquotes**
- **Links**
- **Horizontal rules**

All markdown elements are theme-aware and will adapt to light, dark, and black themes.

## Usage

The markdown rendering is automatically applied to AI messages. User messages remain as plain text to preserve formatting.

