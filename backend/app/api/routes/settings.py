from fastapi import APIRouter, Depends
from app.core.security import verify_token

router = APIRouter(prefix="/settings")

@router.get("")
async def get_settings(token: str = Depends(verify_token)):
    return {"status": "ok", "settings": {"theme": "dark"}}
