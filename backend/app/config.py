from pydantic_settings import BaseSettings
from typing import Optional
import os


class Settings(BaseSettings):
    SECRET_KEY: str = "physique-ai-default-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    GEMINI_API_KEY: Optional[str] = None
    DATABASE_URL: str = "sqlite:///./physique_ai.db"
    UPLOAD_DIR: str = "/tmp/physique-ai-uploads" if os.getenv("VERCEL") == "1" else "./uploads"
    SEED_DEMO_DATA: bool = True

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
