from fastapi import APIRouter, HTTPException, Depends
from typing import List
from app.schemas.conversation import ConversationCreate, ConversationResponse
from app.schemas.message import MessageCreate, MessageResponse
from app.repositories.conversation_repository import ConversationRepository
from app.services.chat_service import ChatService
from app.core.security import verify_token

router = APIRouter(prefix="/sessions")
chat_service = ChatService()
repo = ConversationRepository()

@router.get("", response_model=List[ConversationResponse])
async def get_sessions(token: str = Depends(verify_token)):
    convs = await repo.list_conversations()
    # Map Beanie documents to Schema responses
    return [ConversationResponse(id=str(c.id), title=c.title, created_at=c.created_at, updated_at=c.updated_at) for c in convs]

@router.post("", response_model=ConversationResponse)
async def create_session(payload: ConversationCreate, token: str = Depends(verify_token)):
    conv = await repo.create_conversation(title=payload.title)
    return ConversationResponse(id=str(conv.id), title=conv.title, created_at=conv.created_at, updated_at=conv.updated_at)

@router.delete("/{session_id}")
async def delete_session(session_id: str, token: str = Depends(verify_token)):
    deleted = await repo.delete_conversation(session_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Session not found")
    return {"message": "Session deleted successfully"}

@router.post("/{session_id}/messages", response_model=MessageResponse)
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
