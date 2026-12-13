from pydantic_settings import BaseSettings
from typing import Optional
import os

is_vercel = os.getenv("VERCEL") == "1"


class Settings(BaseSettings):
    SECRET_KEY: str = "physique-ai-default-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    GEMINI_API_KEY: Optional[str] = None
    DATABASE_URL: str = "sqlite:////tmp/physique-ai.db" if is_vercel else "sqlite:///./physique_ai.db"
    UPLOAD_DIR: str = "/tmp/physique-ai-uploads" if is_vercel else "./uploads"
    SEED_DEMO_DATA: bool = not is_vercel

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
