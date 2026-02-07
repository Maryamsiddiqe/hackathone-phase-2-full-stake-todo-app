"""Verify data in Neon database"""
from app.database.session import engine
from sqlalchemy import text

with engine.connect() as conn:
    # Check users
    result = conn.execute(text('SELECT id, email, username FROM users'))
    users = list(result)
    print(f"USERS IN NEON: {len(users)} total")
    for row in users:
        print(f"  ID={row[0]}, Email={row[1]}, Username={row[2]}")

    # Check tasks
    result = conn.execute(text('SELECT id, title, user_id, completed FROM tasks'))
    tasks = list(result)
    print(f"\nTASKS IN NEON: {len(tasks)} total")
    for row in tasks:
        print(f"  ID={row[0]}, Title={row[1]}, UserID={row[2]}, Completed={row[3]}")

print("\nData verification complete!")
