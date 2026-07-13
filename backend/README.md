# ⚡ Luma Chatbot - Backend Services

This folder contains the FastAPI-powered Python backend application for the **Luma** chatbot. It handles REST requests from the React frontend, manages a local SQLite file database for message persistence, and generates AI chat completions through the Groq SDK (falling back to a local mock mode if no API key is set).

---

## 🚀 Getting Started

### 1. Local Development Setup

1. **Ensure Python 3.10+ is installed** on your system.
2. **Create and Activate a Virtual Environment:**
   ```bash
   python -m venv .venv
   # Windows Command Prompt:
   .venv\Scripts\activate.bat
   # Windows PowerShell:
   .venv\Scripts\Activate.ps1
   # macOS/Linux:
   source .venv/bin/activate
   ```
3. **Install Dependencies:**
   ```bash
   pip install -r requirements.txt
   ```
4. **Configure Environment Variables (`.env`):**
   Create a `.env` file in the `backend` root:
   ```env
   PROJECT_NAME="Luma Backend"
   HOST="0.0.0.0"
   PORT=5000
   SQLITE_URL="chatbot.db"
   GROQ_API_KEY="your_groq_api_key_here"
   ```
5. **Run the Server:**
   ```bash
   uvicorn app.main:app --port 5000 --reload
   ```
   - Swagger Documentation: [http://localhost:5000/docs](http://localhost:5000/docs)
   - Alternative ReDoc: [http://localhost:5000/redoc](http://localhost:5000/redoc)

---

## 🗄️ Database Schema & Queries

The database uses SQLite, configured in [database.py](file:///c:/Users/RAMYA%20SRI/OneDrive/Desktop/chatbot/backend/app/database.py). Because standard SQLite queries block execution in Python's async event loop, the backend wraps database access functions inside `asyncio.to_thread` to ensure non-blocking, multi-threaded operations.

### Schema Details:
- **`conversations` Table:**
  - `id`: TEXT PRIMARY KEY (UUID v4)
  - `title`: TEXT
  - `created_at`: TEXT (ISO timestamp string)
  - `updated_at`: TEXT (ISO timestamp string)

- **`messages` Table:**
  - `id`: TEXT PRIMARY KEY (UUID v4)
  - `conversation_id`: TEXT (FOREIGN KEY referencing `conversations.id` with `ON DELETE CASCADE`)
  - `role`: TEXT (user, assistant, system)
  - `content`: TEXT
  - `created_at`: TEXT (ISO timestamp string)

---

## 🤖 LLM Completion Service

The chat completion logic resides in [services.py](file:///c:/Users/RAMYA%20SRI/OneDrive/Desktop/chatbot/backend/app/services.py). It includes:

1. **`GroqService`:**
   - If a valid `GROQ_API_KEY` is detected, it communicates with the Groq Async client using the model `llama-3.1-8b-instant`.
   - If the API key is missing or set to the default placeholder, it operates in **Mock Mode** to support local testing without internet access or valid tokens.
   - **Mock Preset Rules:**
     - Requests matching "addition" and "python" return a clean Python snippet to calculate additions.
     - Requests matching "sql", "schema", or "database" return a PostgreSQL relational schema mockup.
     - All other requests return a standard confirmation greeting containing the exact message queried.

2. **`ChatService`:**
   - Appends the incoming user message to the database.
   - Fetches the active conversation history to maintain context.
   - Passes the history to `GroqService` and saves the assistant's reply before returning it.

---

## 🧪 Testing

The backend includes test packages with `pytest`. To run tests:

```bash
# In backend virtual environment:
pytest
```
Dependencies required for tests (installed via `requirements.txt`):
- `pytest`
- `pytest-asyncio`
- `httpx` (for making request assertions on the FastAPI TestClient)
