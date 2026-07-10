from groq import AsyncGroq
import logging
from app.config import settings
from app.database import ConversationRepository, Message

logger = logging.getLogger(__name__)

class GroqService:
    def __init__(self):
        self.api_key = settings.GROQ_API_KEY
        if self.api_key and self.api_key != "your_groq_api_key_here":
            self.client = AsyncGroq(api_key=self.api_key)
        else:
            self.client = None
            logger.warning("GROQ_API_KEY is not set or is using default placeholder. GroqService will run in mock mode.")

    async def generate_response(self, messages: list) -> str:
        if not self.client:
            user_msg = messages[-1]["content"] if messages else ""
            user_msg_lower = user_msg.lower()
            
            # 1. Custom mock response for Python Addition request
            if "addition" in user_msg_lower and ("python" in user_msg_lower or "code" in user_msg_lower):
                return (
                    "Here is the Python function to perform addition of two numbers:\n\n"
                    "```python\n"
                    "def add_numbers(num1, num2):\n"
                    "    \"\"\"\n"
                    "    Returns the sum of num1 and num2.\n"
                    "    \"\"\"\n"
                    "    return num1 + num2\n\n"
                    "# Example usage:\n"
                    "number1 = 15\n"
                    "number2 = 27\n"
                    "result = add_numbers(number1, number2)\n"
                    "print(f\"The sum of {number1} and {number2} is: {result}\")\n"
                    "```\n\n"
                    "You can copy and execute this block. (Please set `GROQ_API_KEY` in `backend/.env` to query real LLMs.)"
                )
            
            # 2. Custom mock response for SQL/Database schema request
            elif "sql" in user_msg_lower or "schema" in user_msg_lower or "database" in user_msg_lower:
                return (
                    "Here is a relational SQL DDL schema mapping products, users, and orders:\n\n"
                    "```sql\n"
                    "CREATE TABLE users (\n"
                    "    id SERIAL PRIMARY KEY,\n"
                    "    name VARCHAR(100) NOT NULL,\n"
                    "    email VARCHAR(100) UNIQUE NOT NULL,\n"
                    "    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n"
                    ");\n\n"
                    "CREATE TABLE products (\n"
                    "    id SERIAL PRIMARY KEY,\n"
                    "    name VARCHAR(150) NOT NULL,\n"
                    "    price NUMERIC(10, 2) NOT NULL,\n"
                    "    stock INT DEFAULT 0\n"
                    ");\n\n"
                    "CREATE TABLE orders (\n"
                    "    id SERIAL PRIMARY KEY,\n"
                    "    user_id INT REFERENCES users(id) ON DELETE CASCADE,\n"
                    "    order_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,\n"
                    "    total_amount NUMERIC(10, 2) NOT NULL\n"
                    ");\n"
                    "```\n\n"
                    "You can execute this DDL script in PostgreSQL to initialize tables. (Please set `GROQ_API_KEY` in `backend/.env` to query real LLMs.)"
                )
            
            # 3. Default mock response
            return (
                f"Hello! This is a mock response from the Luma backend since `GROQ_API_KEY` is not configured.\n\n"
                f"You asked: **\"{user_msg}\"**\n\n"
                f"To query live models, please configure a valid `GROQ_API_KEY` inside your `backend/.env` configuration."
            )

        try:
            formatted_messages = [
                {"role": m.get("role", "user"), "content": m.get("content", "")}
                for m in messages
            ]
            chat_completion = await self.client.chat.completions.create(
                messages=formatted_messages,
                model="llama-3.1-8b-instant",
            )
            return chat_completion.choices[0].message.content
        except Exception as e:
            logger.error(f"Error calling Groq API: {e}")
            raise e


class ChatService:
    def __init__(self):
        self.repo = ConversationRepository()
        self.groq = GroqService()

    async def handle_user_message(self, conv_id: str, content: str) -> Message:
        await self.repo.create_message(conv_id=conv_id, role="user", content=content)
        history = await self.repo.get_messages(conv_id)
        llm_messages = [{"role": msg.role, "content": msg.content} for msg in history]
        assistant_reply = await self.groq.generate_response(llm_messages)
        assistant_msg = await self.repo.create_message(conv_id=conv_id, role="assistant", content=assistant_reply)
        return assistant_msg
