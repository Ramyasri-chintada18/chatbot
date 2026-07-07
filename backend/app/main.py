from fastapi import FastAPI
from contextlib import asynccontextmanager
from app.config.settings import settings
from app.database.database import init_db
from app.api.router import router as api_router
from app.middleware.cors import setup_cors
from app.middleware.error_handler import setup_error_handler
from app.utils.logger import setup_logger

@asynccontextmanager
async def lifespan(app: FastAPI):
    setup_logger()
    await init_db()
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    lifespan=lifespan
)

setup_cors(app)
setup_error_handler(app)

app.include_router(api_router)

@app.get("/")
def read_root():
    return {"message": "Welcome to Chatbot API", "project": settings.PROJECT_NAME}
