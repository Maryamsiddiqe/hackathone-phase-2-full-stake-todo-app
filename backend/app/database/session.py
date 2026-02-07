from sqlmodel import create_engine, Session
from app.environments import settings
import os

# Use DATABASE_URL from settings (loaded from .env)
DATABASE_URL = settings.DATABASE_URL

# Create the database engine
# For PostgreSQL, we need to add connect_args for proper connection handling
if DATABASE_URL.startswith('postgresql'):
    engine = create_engine(
        DATABASE_URL,
        echo=True,
        pool_pre_ping=True,  # Verify connections before using them
        pool_recycle=3600,   # Recycle connections after 1 hour
    )
else:
    # For SQLite (fallback)
    engine = create_engine(DATABASE_URL, echo=True)

def get_session():
    """Dependency to get a database session."""
    with Session(engine) as session:
        yield session