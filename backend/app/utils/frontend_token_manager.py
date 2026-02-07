"""
Frontend-like token management utilities for demonstration purposes.
In a real implementation, this would be part of the Next.js frontend.
"""

import os
from typing import Optional
import secrets
import jwt
from datetime import datetime, timedelta
from app.environments import settings


class FrontendTokenManager:
    """
    Token management for frontend (simulated).
    In a real application, this would be implemented in the Next.js frontend.
    """

    def __init__(self):
        self.storage = {}

    def store_token(self, token: str, user_id: str) -> bool:
        """
        Store the JWT token securely in frontend (simulated).
        In real frontend: use httpOnly cookies or secure local storage.
        """
        try:
            self.storage['jwt_token'] = token
            self.storage['user_id'] = user_id
            return True
        except Exception:
            return False

    def get_token(self) -> Optional[str]:
        """
        Retrieve the stored JWT token.
        """
        return self.storage.get('jwt_token')

    def remove_token(self) -> bool:
        """
        Remove the stored token (logout).
        """
        if 'jwt_token' in self.storage:
            del self.storage['jwt_token']
        if 'user_id' in self.storage:
            del self.storage['user_id']
        return True

    def is_token_valid(self, token: str) -> bool:
        """
        Check if the token is still valid (hasn't expired).
        """
        try:
            payload = jwt.decode(
                token,
                settings.BETTER_AUTH_SECRET,
                algorithms=[settings.ALGORITHM],
                options={"verify_signature": False}  # Don't verify in this check, just decode
            )

            exp = payload.get("exp")
            if exp is None:
                return False

            return datetime.fromtimestamp(exp) > datetime.utcnow()
        except Exception:
            return False

    def attach_token_to_request(self, headers: dict) -> dict:
        """
        Attach the stored token to request headers.
        """
        token = self.get_token()
        if token:
            headers["Authorization"] = f"Bearer {token}"
        return headers


# Global instance for demonstration
frontend_token_manager = FrontendTokenManager()