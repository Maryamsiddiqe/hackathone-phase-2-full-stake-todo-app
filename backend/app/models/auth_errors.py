from pydantic import BaseModel
from typing import Optional


class AuthError(BaseModel):
    """Standard authentication error response model."""

    error: str
    message: str
    detail: Optional[str] = None


class TokenValidationError(AuthError):
    """Error model for token validation failures."""

    error: str = "TOKEN_VALIDATION_ERROR"
    message: str = "Token validation failed"


class UnauthorizedError(AuthError):
    """Error model for unauthorized access attempts."""

    error: str = "UNAUTHORIZED_ACCESS"
    message: str = "Unauthorized access attempt"


class CredentialsError(AuthError):
    """Error model for invalid credentials."""

    error: str = "INVALID_CREDENTIALS"
    message: str = "Invalid credentials provided"