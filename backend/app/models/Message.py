from datetime import datetime
from beanie import Document
from pydantic import Field

class Message(Document):
    conversation_id: str = Field(...)
    role: str = Field(...)  # user, assistant, system
    content: str = Field(...)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "messages"
