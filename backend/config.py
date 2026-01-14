"""
Configuration management for LocalAI Nexus Chat Platform.
"""
import os
from pathlib import Path
from functools import lru_cache
from typing import Optional
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # Application settings
    app_name: str = "LocalAI Nexus"
    app_version: str = "1.0.0"
    debug: bool = False
    
    # Server settings
    host: str = "0.0.0.0"
    port: int = 8000
    
    # Ollama configuration
    ollama_base_url: str = "http://localhost:11434"
    ollama_timeout: int = 300  # 5 minutes for long responses
    
    # Database configuration
    database_path: str = "./data/chat_platform.db"
    
    # API Key settings
    api_key_prefix: str = "nak_"
    api_key_length: int = 32
    
    # Rate limiting
    rate_limit_requests: int = 60  # per minute
    rate_limit_window: int = 60  # seconds
    
    # Security
    secret_key: str = "change-this-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    
    # CORS
    cors_origins: list = ["*"]
    
    # Model defaults
    default_model: str = "qwen2.5:7b"
    max_tokens: int = 4096
    temperature: float = 0.7
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()


def get_database_url() -> str:
    """Get the database URL for SQLAlchemy."""
    settings = get_settings()
    return f"sqlite:///{settings.database_path}"


def ensure_database_dir():
    """Ensure the database directory exists."""
    settings = get_settings()
    db_path = Path(settings.database_path)
    db_path.parent.mkdir(parents=True, exist_ok=True)
