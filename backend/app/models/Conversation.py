from datetime import datetime
from pydantic import BaseModel, Field

class Conversation(BaseModel):
    id: str
    title: str = "New Conversation"
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
