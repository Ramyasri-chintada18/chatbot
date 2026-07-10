from fastapi import APIRouter, HTTPException, Depends, Security
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel, ConfigDict

from app.database import ConversationRepository
from app.services import ChatService

# --- Pydantic Request/Response Schemas ---
class ConversationBase(BaseModel):
    title: Optional[str] = "New Conversation"

class ConversationCreate(ConversationBase):
    pass

class ConversationResponse(ConversationBase):
    id: str
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)

class MessageBase(BaseModel):
    role: str
    content: str

class MessageCreate(BaseModel):
    message: str

class MessageResponse(MessageBase):
    id: str
    conversation_id: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Security/Auth Mock Dependency ---
security = HTTPBearer(auto_error=False)

async def verify_token(credentials: HTTPAuthorizationCredentials = Security(security)):
    if credentials is None:
        return None
    token = credentials.credentials
    # Mock JWT authentication token verification
    return token


# --- Router Initialization ---
router = APIRouter(prefix="/api")

chat_service = ChatService()
repo = ConversationRepository()


# --- Sessions (Chat) Routes ---
@router.get("/sessions", response_model=List[ConversationResponse])
async def get_sessions(token: str = Depends(verify_token)):
    convs = await repo.list_conversations()
    return [ConversationResponse(id=str(c.id), title=c.title, created_at=c.created_at, updated_at=c.updated_at) for c in convs]

@router.post("/sessions", response_model=ConversationResponse)
async def create_session(payload: ConversationCreate, token: str = Depends(verify_token)):
    conv = await repo.create_conversation(title=payload.title)
    return ConversationResponse(id=str(conv.id), title=conv.title, created_at=conv.created_at, updated_at=conv.updated_at)

@router.delete("/sessions/{session_id}")
async def delete_session(session_id: str, token: str = Depends(verify_token)):
    deleted = await repo.delete_conversation(session_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"message": "Session deleted successfully"}

@router.post("/sessions/{session_id}/messages", response_model=MessageResponse)
async def send_message(session_id: str, payload: MessageCreate, token: str = Depends(verify_token)):
    conv = await repo.get_conversation(session_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Session not found")
    
    msg = await chat_service.handle_user_message(conv_id=session_id, content=payload.message)
    return MessageResponse(
        id=str(msg.id),
        conversation_id=msg.conversation_id,
        role=msg.role,
        content=msg.content,
        created_at=msg.created_at
    )


# --- History Routes ---
@router.get("/conversations/{session_id}", response_model=List[MessageResponse])
async def get_conversation_history(session_id: str, token: str = Depends(verify_token)):
    conv = await repo.get_conversation(session_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    msgs = await repo.get_messages(session_id)
    return [
        MessageResponse(
            id=str(m.id),
            conversation_id=m.conversation_id,
            role=m.role,
            content=m.content,
            created_at=m.created_at
        ) for m in msgs
    ]

@router.delete("/conversations/{session_id}")
async def clear_conversation(session_id: str, token: str = Depends(verify_token)):
    conv = await repo.get_conversation(session_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    await repo.clear_messages(session_id)
    return {"message": "Conversation cleared successfully"}


# --- Settings Routes ---
@router.get("/settings")
async def get_settings(token: str = Depends(verify_token)):
    return {"status": "ok", "settings": {"theme": "dark"}}
