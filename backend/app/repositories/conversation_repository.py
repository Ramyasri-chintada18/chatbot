from typing import List, Optional
from app.models.Conversation import Conversation
from app.models.Message import Message
from datetime import datetime

class ConversationRepository:
    @staticmethod
    async def create_conversation(title: Optional[str] = None) -> Conversation:
        title = title or "New Conversation"
        conv = Conversation(title=title)
        await conv.insert()
        return conv

    @staticmethod
    async def get_conversation(conv_id: str) -> Optional[Conversation]:
        return await Conversation.get(conv_id)

    @staticmethod
    async def list_conversations() -> List[Conversation]:
        return await Conversation.find_all().sort("-updated_at").to_list()

    @staticmethod
    async def delete_conversation(conv_id: str) -> bool:
        conv = await Conversation.get(conv_id)
        if not conv:
            return False
        # Delete associated messages
        await Message.find(Message.conversation_id == conv_id).delete()
        await conv.delete()
        return True

    @staticmethod
    async def create_message(conv_id: str, role: str, content: str) -> Message:
        # Update conversation's updated_at timestamp
        conv = await Conversation.get(conv_id)
        if conv:
            conv.updated_at = datetime.utcnow()
            await conv.save()

        msg = Message(conversation_id=conv_id, role=role, content=content)
        await msg.insert()
        return msg

    @staticmethod
    async def get_messages(conv_id: str) -> List[Message]:
        return await Message.find(Message.conversation_id == conv_id).sort("created_at").to_list()

    @staticmethod
    async def clear_messages(conv_id: str) -> bool:
        await Message.find(Message.conversation_id == conv_id).delete()
        conv = await Conversation.get(conv_id)
        if conv:
            conv.updated_at = datetime.utcnow()
            await conv.save()
        return True
