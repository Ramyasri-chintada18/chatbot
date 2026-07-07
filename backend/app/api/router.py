from fastapi import APIRouter
from app.api.routes import chat, history, settings

router = APIRouter(prefix="/api")

router.include_router(chat.router)
router.include_router(history.router)
router.include_router(settings.router)
