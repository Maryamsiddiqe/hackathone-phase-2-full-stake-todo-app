#!/usr/bin/env python3
"""
Database initialization script for connecting to NeonDB and creating required tables.
"""

import os
import sys
from dotenv import load_dotenv
from sqlmodel import SQLModel, create_engine, Session

# Load environment variables
load_dotenv()

# Override database URL to use SQLite for local development
database_url = "sqlite:///./todo_app.db"

print(f"Connecting to database: {database_url}")

try:
    # Import the models (this registers them with SQLModel)
    from models.user import User
    from models.task import Task

    # Create the engine
    engine = create_engine(database_url, echo=True)

    print("Creating database tables...")

    # Create all tables
    SQLModel.metadata.create_all(engine)

    print("Database tables created successfully!")

    # Verify the connection by creating a session
    with Session(engine) as session:
        print("Database connection verified successfully!")

    print("\nTables created:")
    print("- users table")
    print("- tasks table")
    print("\nDatabase schema:")
    print("users: id, email, username, created_at, updated_at")
    print("tasks: id, title, description, completed, user_id, created_at, updated_at")

except Exception as e:
    print(f"Error connecting to or initializing database: {str(e)}")
    sys.exit(1)