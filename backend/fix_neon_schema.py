"""Fix Neon database schema - add missing password_hash column"""
from app.database.session import engine
from sqlalchemy import text

def fix_schema():
    print("Connecting to Neon database...")

    with engine.connect() as conn:
        # Add password_hash column if it doesn't exist
        print("Adding password_hash column to users table...")
        conn.execute(text("""
            ALTER TABLE users
            ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255)
        """))
        conn.commit()
        print("✅ Added password_hash column")

        # Verify the column was added
        result = conn.execute(text("""
            SELECT column_name, data_type
            FROM information_schema.columns
            WHERE table_name = 'users'
        """))

        print("\nCurrent users table schema:")
        for row in result:
            print(f"  - {row[0]}: {row[1]}")

    print("\n✅ Schema fix completed successfully!")

if __name__ == "__main__":
    fix_schema()
