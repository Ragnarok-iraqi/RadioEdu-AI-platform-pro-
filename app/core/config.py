
from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    APP_NAME: str = "RadioEdu API"
    SUPABASE_URL: str
    SUPABASE_KEY: str
    API_KEY: str  # Google Gemini API Key
    JWT_SECRET: Optional[str] = None
    ALGORITHM: str = "HS256"
    
    class Config:
        env_file = ".env"

settings = Settings()
