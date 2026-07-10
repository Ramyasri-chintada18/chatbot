from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Luma Backend"
    HOST: str = "0.0.0.0"
    PORT: int = 5000
    SQLITE_URL: str = "chatbot.db"
    GROQ_API_KEY: str = ""

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
