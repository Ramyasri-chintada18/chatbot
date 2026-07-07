from app.repositories.conversation_repository import ConversationRepository
from app.services.groq_service import GroqService
from app.models.Message import Message

class ChatService:
    def __init__(self):
        self.repo = ConversationRepository()
        self.groq = GroqService()

    async def handle_user_message(self, conv_id: str, content: str) -> Message:
        # Create user message
        await self.repo.create_message(conv_id=conv_id, role="user", content=content)

        # Get history of conversation to send to LLM
        history = await self.repo.get_messages(conv_id)
        
        # Prepare list for Groq
        llm_messages = [{"role": msg.role, "content": msg.content} for msg in history]

        # Call Groq LLM API
        assistant_reply = await self.groq.generate_response(llm_messages)

        # Store response
        assistant_msg = await self.repo.create_message(conv_id=conv_id, role="assistant", content=assistant_reply)

        return assistant_msg
