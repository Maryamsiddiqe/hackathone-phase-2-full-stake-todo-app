from pydantic_settings import BaseSettings
from typing import Optional
import os


class AuthSettings(BaseSettings):
    """Authentication settings loaded from environment variables."""

    # JWT Configuration
    better_auth_secret: str = os.getenv("BETTER_AUTH_SECRET", "your-fallback-secret-key-for-development")
    better_auth_jwt_expires_in: str = os.getenv("BETTER_AUTH_JWT_EXPIRES_IN", "24h")

    # Database Configuration (for auth if needed)
    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./todo_app.db")


# Create settings instance
auth_settings = AuthSettings()