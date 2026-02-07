from pydantic import BaseModel
from typing import Optional


class AuthenticatedUser(BaseModel):
    """Represents an authenticated user with extracted information from JWT token."""

    user_id: str
    email: str
    is_active: bool = True


class TokenPayload(BaseModel):
    """Represents the payload data from a decoded JWT token."""

    sub: Optional[str] = None  # Subject (user ID)
    email: Optional[str] = None
    exp: Optional[int] = None  # Expiration time
    iat: Optional[int] = None  # Issued at time
    iss: Optional[str] = None  # Issuer
    aud: Optional[str] = None  # Audience