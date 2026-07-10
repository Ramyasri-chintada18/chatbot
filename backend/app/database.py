import sqlite3
import uuid
import asyncio
from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field
from app.config import settings

# --- Pydantic Data Models ---
class Conversation(BaseModel):
    id: str
    title: str = "New Conversation"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class Message(BaseModel):
    id: str
    conversation_id: str
    role: str  # user, assistant, system
    content: str
    created_at: datetime = Field(default_factory=datetime.utcnow)


# --- SQLite Query Execution Helpers ---
def execute_query(query: str, params: tuple = (), commit: bool = False, fetchall: bool = False, fetchone: bool = False):
    db_path = settings.SQLITE_URL
    with sqlite3.connect(db_path) as conn:
        conn.row_factory = sqlite3.Row
        # Enable Foreign Key support in SQLite
        conn.execute("PRAGMA foreign_keys = ON;")
        cursor = conn.cursor()
        cursor.execute(query, params)
        if commit:
            conn.commit()
        if fetchall:
            return [dict(row) for row in cursor.fetchall()]
        if fetchone:
            row = cursor.fetchone()
            return dict(row) if row else None
        return None

async def run_query(query: str, params: tuple = (), commit: bool = False, fetchall: bool = False, fetchone: bool = False):
    return await asyncio.to_thread(execute_query, query, params, commit, fetchall, fetchone)


# --- Database Schema Initialization ---
def init_db_sync():
    db_path = settings.SQLITE_URL
    with sqlite3.connect(db_path) as conn:
        cursor = conn.cursor()
        cursor.execute("PRAGMA foreign_keys = ON;")
        
        # Create Conversations table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS conversations (
                id TEXT PRIMARY KEY,
                title TEXT,
                created_at TEXT,
                updated_at TEXT
            )
        """)
        
        # Create Messages table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS messages (
                id TEXT PRIMARY KEY,
                conversation_id TEXT,
                role TEXT,
                content TEXT,
                created_at TEXT,
                FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
            )
        """)
        conn.commit()

async def init_db():
    await asyncio.to_thread(init_db_sync)


# --- CRUD Operations Repository ---
class ConversationRepository:
    @staticmethod
    def _to_conversation(row: dict) -> Conversation:
        return Conversation(
            id=row["id"],
            title=row["title"],
            created_at=datetime.fromisoformat(row["created_at"]),
            updated_at=datetime.fromisoformat(row["updated_at"])
        )

    @staticmethod
    def _to_message(row: dict) -> Message:
        return Message(
            id=row["id"],
            conversation_id=row["conversation_id"],
            role=row["role"],
            content=row["content"],
            created_at=datetime.fromisoformat(row["created_at"])
        )

    @staticmethod
    async def create_conversation(title: Optional[str] = None) -> Conversation:
        title = title or "New Conversation"
        conv_id = str(uuid.uuid4())
        now = datetime.utcnow()
        await run_query(
            "INSERT INTO conversations (id, title, created_at, updated_at) VALUES (?, ?, ?, ?)",
            (conv_id, title, now.isoformat(), now.isoformat()),
            commit=True
        )
        return Conversation(id=conv_id, title=title, created_at=now, updated_at=now)

    @staticmethod
    async def get_conversation(conv_id: str) -> Optional[Conversation]:
        row = await run_query("SELECT * FROM conversations WHERE id = ?", (conv_id,), fetchone=True)
        return ConversationRepository._to_conversation(row) if row else None

    @staticmethod
    async def list_conversations() -> List[Conversation]:
        rows = await run_query("SELECT * FROM conversations ORDER BY updated_at DESC", fetchall=True)
        return [ConversationRepository._to_conversation(row) for row in rows]

    @staticmethod
    async def delete_conversation(conv_id: str) -> bool:
        row = await run_query("SELECT id FROM conversations WHERE id = ?", (conv_id,), fetchone=True)
        if not row:
            return False
        await run_query("DELETE FROM conversations WHERE id = ?", (conv_id,), commit=True)
        return True

    @staticmethod
    async def create_message(conv_id: str, role: str, content: str) -> Message:
        now = datetime.utcnow()
        await run_query(
            "UPDATE conversations SET updated_at = ? WHERE id = ?",
            (now.isoformat(), conv_id),
            commit=True
        )
        msg_id = str(uuid.uuid4())
        await run_query(
            "INSERT INTO messages (id, conversation_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)",
            (msg_id, conv_id, role, content, now.isoformat()),
            commit=True
        )
        return Message(id=msg_id, conversation_id=conv_id, role=role, content=content, created_at=now)

    @staticmethod
    async def get_messages(conv_id: str) -> List[Message]:
        rows = await run_query(
            "SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC",
            (conv_id,),
            fetchall=True
        )
        return [ConversationRepository._to_message(row) for row in rows]

    @staticmethod
    async def clear_messages(conv_id: str) -> bool:
        await run_query("DELETE FROM messages WHERE conversation_id = ?", (conv_id,), commit=True)
        now = datetime.utcnow()
        await run_query(
            "UPDATE conversations SET updated_at = ? WHERE id = ?",
            (now.isoformat(), conv_id),
            commit=True
        )
        return True
