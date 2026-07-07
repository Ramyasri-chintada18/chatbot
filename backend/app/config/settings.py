from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Chatbot Backend"
    HOST: str = "0.0.0.0"
    PORT: int = 5000
    MONGODB_URL: str = "mongodb://localhost:27017/chatbot"
    GROQ_API_KEY: str = ""

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
