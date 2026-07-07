import motor.motor_asyncio
from beanie import init_beanie
from app.config.settings import settings
from app.models.Conversation import Conversation
from app.models.Message import Message

async def init_db():
    # Initialize Motor client and Beanie ODM
    client = motor.motor_asyncio.AsyncIOMotorClient(settings.MONGODB_URL)
    # Patch client to avoid dynamic attribute access returning a non-callable MotorDatabase
    client.append_metadata = lambda *args, **kwargs: None
    db = client.get_default_database()
    await init_beanie(database=db, document_models=[Conversation, Message])
