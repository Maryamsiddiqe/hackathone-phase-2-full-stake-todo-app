from sqlmodel import SQLModel
from .session import engine
from models.user import User
from models.task import Task


def create_db_and_tables():
    """Initialize the database and create tables."""
    print("Creating database tables...")
    SQLModel.metadata.create_all(bind=engine)
    print("Database tables created successfully.")