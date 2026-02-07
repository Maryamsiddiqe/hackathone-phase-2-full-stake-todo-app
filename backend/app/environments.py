from pydantic_settings import BaseSettings
from typing import Optional
import os


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # Database Configuration
    DATABASE_URL: str = "sqlite:///./todo_app.db"

    # JWT Configuration
    SECRET_KEY: str = "your-default-secret-key"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # Better Auth Configuration
    BETTER_AUTH_SECRET: str = "your-fallback-secret-key-for-development"
    BETTER_AUTH_JWT_EXPIRES_IN: str = "24h"

    # Environment
    ENVIRONMENT: str = "development"

    # Logging
    LOG_LEVEL: str = "INFO"

    class Config:
        # Load from .env file in project root
        env_file = "../.env"
        env_file_encoding = 'utf-8'
        case_sensitive = False


# Create settings instance
settings = Settings()