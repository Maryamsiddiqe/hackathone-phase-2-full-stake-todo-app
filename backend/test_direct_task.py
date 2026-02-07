"""Direct test of task creation to see actual error"""
import sys
sys.path.insert(0, '.')

from models.task import Task
from models.user import User
from app.database.session import engine
from sqlmodel import Session, select
from datetime import datetime

print("Testing task creation directly...")

with Session(engine) as session:
    # Get the test user
    user = session.exec(select(User).where(User.email == 'testneon@example.com')).first()
    if not user:
        print("ERROR: User not found!")
        sys.exit(1)

    print(f"Found user: ID={user.id}, Email={user.email}")

    # Try to create a task
    try:
        task_data = {
            'title': 'Direct Test Task',
            'description': 'Testing direct creation',
            'completed': False,
            'user_id': user.id
        }

        print(f"\nCreating task with data: {task_data}")

        task = Task(**task_data)
        print(f"Task object created: {task}")
        print(f"Task dict: {task.model_dump()}")

        session.add(task)
        print("Task added to session")

        session.commit()
        print("Session committed")

        session.refresh(task)
        print(f"\nSUCCESS! Task created with ID: {task.id}")
        print(f"Full task: {task.model_dump()}")

    except Exception as e:
        print(f"\nERROR: {type(e).__name__}: {str(e)}")
        import traceback
        traceback.print_exc()
        session.rollback()
