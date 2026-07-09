import sqlite3
import asyncio
from app.config.settings import settings

def init_db_sync():
    db_path = settings.SQLITE_URL
    with sqlite3.connect(db_path) as conn:
        cursor = conn.cursor()
        
        # Enable Foreign Key support in SQLite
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
    # Initialize SQLite database schema
    await asyncio.to_thread(init_db_sync)
