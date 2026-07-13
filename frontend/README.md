# 🎨 Luma Chatbot - Frontend Application

This folder contains the React + Vite frontend for **Luma**, a premium AI chatbot platform. It features a Claude-inspired warm minimalist design, multi-session management, dynamic light/dark theming, preset assistant quick-starts, and clean markdown block parsing with clipboard integration.

---

## 🚀 Getting Started

To run the frontend client locally, follow these steps:

1. **Install Dependencies:**
   Make sure you are in the `frontend` folder:
   ```bash
   npm install
   ```

2. **Setup Environment Variables:**
   Create a `.env` file in the `frontend` root if you want to override the default backend URL (defaults to `http://localhost:5000/api`):
   ```env
   VITE_API_URL="http://localhost:5000/api"
   ```

3. **Start Development Server (with HMR):**
   ```bash
   npm run dev
   ```
   Open your browser and navigate to [http://localhost:5173](http://localhost:5173).

4. **Production Build & Preview:**
   To bundle the project for production and test the build locally:
   ```bash
   npm run build
   # Review the production build locally:
   npm run preview
   ```

---

## 📂 Component Directory & State Architecture

### 🧱 Component Hierarchy

All core views are nested inside the [App.jsx](file:///c:/Users/RAMYA%20SRI/OneDrive/Desktop/chatbot/frontend/src/App.jsx) router under `/dashboard/chat` using layout composition:

1. **[DashboardLayout.jsx](file:///c:/Users/RAMYA%20SRI/OneDrive/Desktop/chatbot/frontend/src/components/DashboardLayout.jsx) (Sidebar & Presets)**
   - Houses the sidebar listing historical sessions.
   - Provides a "New Chat" initializer.
   - Includes dropdown buttons for assistant presets (Coding, Content Creator, Research).
   - Hosts the theme toggle switch.

2. **[ChatArea.jsx](file:///c:/Users/RAMYA%20SRI/OneDrive/Desktop/chatbot/frontend/src/components/ChatArea.jsx) (Active Conversation)**
   - Displays bubbles containing the ongoing chat messages.
   - Custom `MessageContent` sub-component filters out cutoff dates and parses code blocks.
   - Provides a copy-to-clipboard option inside formatted code box headers.
   - Automatically scrolls to the bottom on new replies.

### 🌐 State Management: [AppContext.jsx](file:///c:/Users/RAMYA%20SRI/OneDrive/Desktop/chatbot/frontend/src/context/AppContext.jsx)

The application status is managed using the React Context API through two main contexts combined into `AppProvider`:

- **ThemeContext:**
  - Standardizes the active theme: `light` or `dark`.
  - Persists settings in `localStorage` and toggles the `data-theme` attribute on the DOM `html` node.
  - Exposes `theme` and `toggleTheme()`.

- **ChatContext:**
  - Tracks state for `messages`, `sessions`, `currentSession`, `isLoading`, and `isSending`.
  - Exposes actions like `fetchSessions()`, `selectSession()`, `startNewChat()`, `deleteSession()`, and `sendMessage()`.
  - Communicates directly with the API controller layer in `api.js`.

---

## 🎨 Theme Guidelines & Custom CSS

The design system is fully dynamic, configured through variables in [index.css](file:///c:/Users/RAMYA%20SRI/OneDrive/Desktop/chatbot/frontend/src/index.css).

### Design Tokens:
- **Fonts:**
  - Display Font: `Outfit` (sleek, high-end headings).
  - Body Font: `Inter` (neutral, readable sans-serif).
  - Monospace Font: `Fira Code` (for clear code blocks).
- **Warm Light Mode (`:root`):**
  - Background: `#f9f8f6` (warm beige)
  - Sidebar: `#f1efe9` (muted warm tone)
  - Text: `#191919` (soft charcoal)
  - Accent: `#cc5a01` (Anthropic Orange)
- **Warm Dark Mode (`[data-theme='dark']`):**
  - Background: `#141413`
  - Sidebar: `#1e1e1c`
  - Text: `#e3e3e2`
  - Accent: `#e66a08`

You can add or update layout tokens, transitions, custom scrollbars, or animations directly in `index.css`.
