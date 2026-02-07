from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import HTTPException, status
from app.environments import settings
from app.models.auth_user import TokenPayload
from app.utils.jwt_utils import create_access_token, verify_token


class TokenManager:
    """
    Manager class for handling all token-related operations.
    """

    def __init__(self):
        self.secret_key = settings.BETTER_AUTH_SECRET
        self.algorithm = settings.ALGORITHM
        self.access_token_expire_minutes = settings.ACCESS_TOKEN_EXPIRE_MINUTES

    def create_token(self, user_id: str, email: str) -> str:
        """
        Create a new JWT token for the user.
        """
        data = {
            "sub": user_id,
            "email": email,
        }

        expires_delta = timedelta(minutes=self.access_token_expire_minutes)
        token = create_access_token(data=data, expires_delta=expires_delta)
        return token

    def validate_token(self, token: str) -> Optional[dict]:
        """
        Validate a token and return the payload if valid.
        """
        try:
            token_data = verify_token(token)
            if token_data:
                return {
                    "user_id": token_data.user_id,
                    "email": token_data.email
                }
            return None
        except Exception:
            return None

    def decode_token_payload(self, token: str) -> Optional[TokenPayload]:
        """
        Decode token payload without verification (for inspection purposes).
        """
        try:
            payload = jwt.decode(token, options={"verify_signature": False})
            return TokenPayload(**payload)
        except Exception:
            return None

    def is_token_expired(self, token: str) -> bool:
        """
        Check if a token is expired.
        """
        try:
            payload = jwt.decode(token, options={"verify_signature": False})
            exp = payload.get("exp")

            if exp is None:
                return True

            return datetime.fromtimestamp(exp) < datetime.utcnow()
        except Exception:
            return True

    def refresh_token(self, token: str, user_id: str, email: str) -> str:
        """
        Create a new token with the same user data (refresh).
        """
        return self.create_token(user_id, email)


# Global instance
token_manager = TokenManager()