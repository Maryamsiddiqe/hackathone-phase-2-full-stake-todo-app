from sqlmodel import SQLModel, Field, Relationship
from datetime import datetime
from typing import Optional, List


class UserBase(SQLModel):
    email: str = Field(unique=True, nullable=False, max_length=255)
    username: str = Field(unique=True, nullable=False, max_length=100)


class User(UserBase, table=True):
    __tablename__ = "users"

    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(unique=True, nullable=False, max_length=255, index=True)
    username: str = Field(unique=True, nullable=False, max_length=100, index=True)
    password_hash: str = Field(nullable=False)  # Add password hash field

    # Relationship with Task
    tasks: List["Task"] = Relationship(back_populates="user")

    created_at: datetime = Field(default_factory=datetime.now, index=True)
    updated_at: datetime = Field(default_factory=datetime.now)


class UserCreate(UserBase):
    email: str
    username: str


class UserUpdate(SQLModel):
    email: Optional[str] = None
    username: Optional[str] = None


class UserResponse(UserBase):
    id: int
    created_at: datetime
    updated_at: datetime