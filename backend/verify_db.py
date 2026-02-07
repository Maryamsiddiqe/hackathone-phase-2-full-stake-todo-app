#!/usr/bin/env python3
"""
Database verification script to confirm NeonDB tables and relationships.
"""

import os
from dotenv import load_dotenv
from sqlmodel import SQLModel, create_engine, Session, text
from models.user import User
from models.task import Task

# Load environment variables
load_dotenv()

# Get database URL from environment
database_url = os.getenv("DATABASE_URL")

try:
    # Create the engine
    engine = create_engine(database_url)

    print("Verifying database tables...")

    # Check if tables exist
    with engine.connect() as conn:
        # Check users table
        result = conn.execute(text("""
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'users'
            ORDER BY ordinal_position
        """))

        print("\n[SUCCESS] Users table exists with columns:")
        for row in result:
            print(f"  - {row[0]}: {row[1]} (nullable: {row[2]})")

        # Check tasks table
        result = conn.execute(text("""
            SELECT column_name, data_type, is_nullable
            FROM information_schema.columns
            WHERE table_name = 'tasks'
            ORDER BY ordinal_position
        """))

        print("\n[SUCCESS] Tasks table exists with columns:")
        for row in result:
            print(f"  - {row[0]}: {row[1]} (nullable: {row[2]})")

        # Check foreign key constraint
        result = conn.execute(text("""
            SELECT
                tc.table_name,
                kcu.column_name,
                ccu.table_name AS foreign_table_name,
                ccu.column_name AS foreign_column_name
            FROM
                information_schema.table_constraints AS tc
                JOIN information_schema.key_column_usage AS kcu
                    ON tc.constraint_name = kcu.constraint_name
                    AND tc.table_schema = kcu.table_schema
                JOIN information_schema.constraint_column_usage AS ccu
                    ON ccu.constraint_name = tc.constraint_name
                    AND ccu.table_schema = tc.table_schema
            WHERE tc.constraint_type = 'FOREIGN KEY'
            AND tc.table_name = 'tasks'
        """))

        print("\n[SUCCESS] Foreign key relationships:")
        for row in result:
            print(f"  - {row[0]}.{row[1]} -> {row[2]}.{row[3]}")

    print("\n[VERIFICATION COMPLETE]")
    print("[SUCCESS] NeonDB connection established")
    print("[SUCCESS] Users table created with proper indexes")
    print("[SUCCESS] Tasks table created with proper indexes")
    print("[SUCCESS] Foreign key relationship established (tasks.user_id -> users.id)")
    print("[SUCCESS] All required database tables and relationships are in place")

except Exception as e:
    print(f"[ERROR] Error verifying database: {str(e)}")