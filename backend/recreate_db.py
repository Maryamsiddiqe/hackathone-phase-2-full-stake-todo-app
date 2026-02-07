#!/usr/bin/env python3
"""
Script to recreate the database with the updated schema.
This is needed because we added a new column (password_hash) to the User model
after the initial table creation.
"""

import os
from sqlmodel import SQLModel, create_engine, text
from app.database.session import engine
from models.user import User
from models.task import Task

def recreate_database():
    """Drop and recreate all tables with the updated schema."""

    print("Dropping and recreating database tables...")

    # Drop all tables
    SQLModel.metadata.drop_all(bind=engine)

    print("All tables dropped successfully.")

    # Create all tables with the new schema
    SQLModel.metadata.create_all(bind=engine)

    print("All tables created successfully with updated schema.")
    print("Database is now ready with the password_hash column in the users table.")

if __name__ == "__main__":
    recreate_database()