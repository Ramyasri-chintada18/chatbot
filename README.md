# 🌟 Luma Chatbot

Luma is a premium, minimalist AI chatbot platform inspired by clean, warm design aesthetics. It features a responsive React-based interface (with light/dark theme toggles and assistant presets) powered by a high-performance FastAPI backend that connects to the Groq API (utilizing `llama-3.1-8b-instant`) with persistent chat histories stored in SQLite.

---

## ✨ Features

### 🎨 Frontend (React + Vite)
- **Claude-Inspired Aesthetics:** A warm, sleek interface designed using custom CSS variables (Warm Light and Warm Dark modes).
- **Session Management:** Easily create new chat sessions, delete old ones, or switch between conversation threads in real time.
- **Preset Assistant Personas:** Instant system prompt injects for specialized roles:
  - **💻 Coding Assistant:** Help with writing, refactoring, and debugging code.
  - **✍️ Content Creator Assistant:** Assist with copywriting, articles, and creative drafting.
  - **🔍 Research Assistant:** Help with summarizing, analyzing, and finding information.
- **Advanced Message Rendering:** Renders text paragraphs, inline code blocks, and full-featured syntax containers with a **one-click copy button** and horizontal scroll management.
- **Responsive Layout:** Responsive design with smooth transitions and micro-animations (e.g., `fadeIn` and `slideInRight`).

### ⚡ Backend (FastAPI + Groq)
- **FastAPI Endpoints:** Clean API architecture using Pydantic validation schemas, global exception handlers, and standard CORS middleware.
- **Groq SDK Integration:** Connects with the lightning-fast Groq Inference API to query `llama-3.1-8b-instant` for responses.
- **SQLite Database Persistence:** Asynchronous thread pool queries using Python's `sqlite3` driver store conversations and message histories persistently.
- **Developer Fallback Mode:** In the absence of a `GROQ_API_KEY`, the backend automatically falls back to an intelligent mock service that responds to SQL schemas, Python additions, or general queries locally.

---

## 🛠️ Tech Stack

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Frontend Core** | React 18 | Declarative component UI |
| **Frontend Bundler**| Vite | Fast HMR and lightweight production builds |
| **State & Theme** | React Context API | Centralized app state and theme variables |
| **Routing** | React Router v7 | Dynamic navigation |
| **Backend Core** | FastAPI | High-performance Python ASGI web framework |
| **Database** | SQLite + `sqlite3` | Zero-configuration file database |
| **AI Engine** | Groq SDK | Llama 3.1 LLM execution |
| **Containerization** | Docker | Streamlined backend hosting |

---

## 📂 Project Structure

```text
chatbot/
├── backend/
│   ├── app/
│   │   ├── api.py           # FastAPI APIRouter and endpoint schemas
│   │   ├── config.py        # Pydantic Settings configuration (Loads .env)
│   │   ├── database.py      # SQLite connection helpers, schema generation, and repository
│   │   ├── main.py          # FastAPI application entry point, lifecycle events, and logging
│   │   └── services.py      # Groq LLM integration and mock-fallback engine
│   ├── .env                 # Environment variables configuration
│   ├── chatbot.db           # SQLite database file
│   ├── Dockerfile           # Backend containerization file
│   └── requirements.txt     # Python backend dependencies
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── ChatArea.jsx         # Chat history rendering, markdown/code parsers, input field
    │   │   └── DashboardLayout.jsx  # Main container, sidebar navigation, preset prompts, theme toggler
    │   ├── context/
    │   │   └── AppContext.jsx       # Consolidated ChatContext and ThemeContext Providers
    │   ├── App.jsx                  # Main router definitions and layout wrappers
    │   ├── api.js                   # Fetch API wrapper for all REST requests
    │   ├── index.css                # Base stylesheet with fonts, light/dark themes, and layout details
    │   └── main.jsx                 # DOM mount entry point
    ├── package.json         # Node.js project configurations and dependencies
    └── vite.config.js       # Vite configuration
```

---

## 🚀 Getting Started

Follow these steps to run the chatbot on your local machine.

### 1. Run the Backend (Python FastAPI)

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```

2. Create a Python virtual environment:
   ```bash
   python -m venv .venv
   ```

3. Activate the virtual environment:
   - **Windows (Command Prompt):**
     ```cmd
     .venv\Scripts\activate.bat
     ```
   - **Windows (PowerShell):**
     ```powershell
     .venv\Scripts\Activate.ps1
     ```
   - **macOS / Linux:**
     ```bash
     source .venv/bin/activate
     ```

4. Install the required dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Configure your environment variables. Check the `.env` file in the `backend` directory. Fill in your Groq API key:
   ```env
   PROJECT_NAME="Chatbot Backend"
   HOST="0.0.0.0"
   PORT=5000
   SQLITE_URL="chatbot.db"
   GROQ_API_KEY="your_groq_api_key_here"
   ```
   > [!NOTE]
   > If no `GROQ_API_KEY` is provided, the backend continues running but replies with mock answers.

6. Start the FastAPI development server:
   ```bash
   uvicorn app.main:app --port 5000 --reload
   ```
   The API will be available at [http://localhost:5000](http://localhost:5000). You can access the Interactive Swagger documentation at [http://localhost:5000/docs](http://localhost:5000/docs).

---

### 2. Run the Frontend (React + Vite)

1. Navigate to the `frontend` directory:
   ```bash
   cd ../frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   Open your browser and navigate to [http://localhost:5173](http://localhost:5173) (or the port specified in your terminal output) to interact with Luma!

---

### 🐳 Running Backend in Docker

If you prefer to run the backend in a isolated Docker container:

1. Build the Docker image inside the `backend` directory:
   ```bash
   docker build -t luma-backend .
   ```

2. Run the container:
   ```bash
   docker run -p 5000:5000 --env-file .env luma-backend
   ```

---

## 📡 API Reference

All routes are prefix-nested under `/api`.

| HTTP Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/api/sessions` | Retrieve all chat sessions sorted by latest activity |
| **POST** | `/api/sessions` | Create a new chat session with a specified title |
| **DELETE** | `/api/sessions/{session_id}` | Delete a chat session and all associated messages |
| **POST** | `/api/sessions/{session_id}/messages` | Send user prompt, trigger Groq execution, and return bot message |
| **GET** | `/api/conversations/{session_id}` | Fetch full message history for a specific chat session |
| **DELETE** | `/api/conversations/{session_id}` | Clear message history for a session without deleting the session itself |
| **GET** | `/api/settings` | Retrieve active backend settings status |

---

## ⚙️ Development Guidelines

- **Theme Modification:** If you want to change colors or styling variables, edit [index.css](file:///c:/Users/RAMYA%20SRI/OneDrive/Desktop/chatbot/frontend/src/index.css). Change values inside `:root` for light theme and `[data-theme='dark']` for dark theme.
- **Database Schema Changes:** Edit the `init_db_sync` helper inside [database.py](file:///c:/Users/RAMYA%20SRI/OneDrive/Desktop/chatbot/backend/app/database.py) to add columns or tables.
- **Mock LLM Customization:** Edit the `generate_response` method inside [services.py](file:///c:/Users/RAMYA%20SRI/OneDrive/Desktop/chatbot/backend/app/services.py) to append or modify preset static answers.
