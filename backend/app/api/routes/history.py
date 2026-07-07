from fastapi import APIRouter, HTTPException, Depends
from typing import List
from app.schemas.message import MessageResponse
from app.repositories.conversation_repository import ConversationRepository
from app.core.security import verify_token

router = APIRouter(prefix="/conversations")
repo = ConversationRepository()

@router.get("/{session_id}", response_model=List[MessageResponse])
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

@router.delete("/{session_id}")
async def clear_conversation(session_id: str, token: str = Depends(verify_token)):
    conv = await repo.get_conversation(session_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    await repo.clear_messages(session_id)
    return {"message": "Conversation cleared successfully"}
