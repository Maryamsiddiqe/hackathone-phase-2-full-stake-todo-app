from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from datetime import timedelta
from typing import Optional
import re
from sqlmodel import Session, select
from models.user import User
from app.utils.jwt_utils import create_access_token, verify_token, TokenData
from app.auth_config import auth_settings
from app.database.session import get_session
from passlib.context import CryptContext
import warnings

# Suppress the bcrypt warning
warnings.filterwarnings("ignore", category=DeprecationWarning)

# Initialize password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Create router
router = APIRouter(prefix="/auth", tags=["Authentication"])

# Define request/response models
class SignUpRequest(BaseModel):
    name: str  # This will be used as the username
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: int
    email: str
    name: str  # This will be the username field


class TokenVerifyResponse(BaseModel):
    valid: bool
    user_id: Optional[int] = None
    email: Optional[str] = None


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plain password against a hashed password."""
    return pwd_context.verify(plain_password, hashed_password)


def hash_password(password: str) -> str:
    """Hash a plain password."""
    # Truncate password to 72 bytes to comply with bcrypt limitations
    if len(password.encode('utf-8')) > 72:
        password = password.encode('utf-8')[:72].decode('utf-8', errors='ignore')
    return pwd_context.hash(password)


def validate_email(email: str) -> bool:
    """Validate email format."""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None


@router.post("/signup", response_model=AuthResponse)
def signup(request: SignUpRequest, session: Session = Depends(get_session)):
    """Register a new user."""
    # Validate email format
    if not validate_email(request.email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid email format"
        )

    # Check if user already exists
    existing_user = session.exec(select(User).where(User.email == request.email)).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )

    # Generate username from name if needed - convert name to username format
    username = request.name.replace(" ", "_").lower()

    # Check if username already exists, if so make it unique
    existing_username = session.exec(select(User).where(User.username == username)).first()
    counter = 1
    original_username = username
    while existing_username:
        username = f"{original_username}{counter}"
        existing_username = session.exec(select(User).where(User.username == username)).first()
        counter += 1

    # Hash the password
    hashed_password = hash_password(request.password)

    # Create new user
    user = User(
        username=username,
        email=request.email,
        password_hash=hashed_password
    )

    session.add(user)
    session.commit()
    session.refresh(user)

    # Create access token
    access_token_expires = timedelta(minutes=30)  # 30 minutes expiry
    access_token = create_access_token(
        data={"sub": str(user.id), "email": user.email},
        expires_delta=access_token_expires
    )

    return AuthResponse(
        access_token=access_token,
        user_id=user.id,
        email=user.email,
        name=user.username  # Return the username as name
    )


@router.post("/login", response_model=AuthResponse)
def login(request: LoginRequest, session: Session = Depends(get_session)):
    """Authenticate user and return access token."""
    # Find user by email
    user = session.exec(select(User).where(User.email == request.email)).first()

    if not user or not verify_password(request.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # Create access token
    access_token_expires = timedelta(minutes=30)  # 30 minutes expiry
    access_token = create_access_token(
        data={"sub": str(user.id), "email": user.email},
        expires_delta=access_token_expires
    )

    return AuthResponse(
        access_token=access_token,
        user_id=user.id,
        email=user.email,
        name=user.username
    )


@router.post("/logout")
def logout(credentials: HTTPAuthorizationCredentials = Depends(HTTPBearer())):
    """Logout user (currently just validates token presence)."""
    # In a real application, you might want to implement token blacklisting
    # For now, we just validate that the user provided a token
    token_data = verify_token(credentials.credentials)
    if not token_data:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )

    return {"message": "Logged out successfully"}


@router.get("/me", response_model=User)
def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(HTTPBearer()),
                   session: Session = Depends(get_session)):
    """Get current user info based on token."""
    token_data = verify_token(credentials.credentials)
    if not token_data:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )

    user = session.exec(select(User).where(User.id == int(token_data.user_id))).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    return user