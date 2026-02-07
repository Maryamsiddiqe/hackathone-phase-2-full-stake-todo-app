from .session import engine
from sqlmodel import SQLModel
from models.user import User
from models.task import Task


def create_db_and_tables():
    """Initialize the database and create tables."""
    SQLModel.metadata.create_all(engine)