import pytest
from fastapi.testclient import TestClient
from sqlmodel import Session
from models.user import User
from models.task import Task
from main import app


def test_create_and_get_task(client: TestClient, session: Session):
    # Create a user first
    user = User(email="test@example.com", username="testuser")
    session.add(user)
    session.commit()
    session.refresh(user)

    # Create a task
    response = client.post(
        f"/api/users/{user.id}/tasks",
        json={
            "title": "Test Task",
            "description": "Test Description",
            "completed": False,
            "user_id": user.id
        }
    )

    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Test Task"
    assert data["description"] == "Test Description"
    assert data["completed"] is False
    assert data["user_id"] == user.id

    # Get the created task
    task_id = data["id"]
    response = client.get(f"/api/users/{user.id}/tasks/{task_id}")

    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Test Task"


def test_list_user_tasks(client: TestClient, session: Session):
    # Create a user
    user = User(email="test2@example.com", username="testuser2")
    session.add(user)
    session.commit()
    session.refresh(user)

    # Create multiple tasks for the user
    for i in range(3):
        task = Task(title=f"Task {i}", description=f"Description {i}", user_id=user.id)
        session.add(task)
    session.commit()

    # Get all tasks for the user
    response = client.get(f"/api/users/{user.id}/tasks")

    assert response.status_code == 200
    data = response.json()
    assert data["total"] == 3
    assert len(data["tasks"]) == 3


def test_update_task(client: TestClient, session: Session):
    # Create a user
    user = User(email="test3@example.com", username="testuser3")
    session.add(user)
    session.commit()
    session.refresh(user)

    # Create a task
    task = Task(title="Original Task", description="Original Description", user_id=user.id)
    session.add(task)
    session.commit()
    session.refresh(task)

    # Update the task
    response = client.put(
        f"/api/users/{user.id}/tasks/{task.id}",
        json={
            "title": "Updated Task",
            "description": "Updated Description",
            "completed": True
        }
    )

    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Updated Task"
    assert data["completed"] is True


def test_delete_task(client: TestClient, session: Session):
    # Create a user
    user = User(email="test4@example.com", username="testuser4")
    session.add(user)
    session.commit()
    session.refresh(user)

    # Create a task
    task = Task(title="Task to Delete", user_id=user.id)
    session.add(task)
    session.commit()
    session.refresh(task)

    # Delete the task
    response = client.delete(f"/api/users/{user.id}/tasks/{task.id}")

    assert response.status_code == 204

    # Verify the task is gone
    response = client.get(f"/api/users/{user.id}/tasks/{task.id}")
    assert response.status_code == 404


def test_toggle_task_completion(client: TestClient, session: Session):
    # Create a user
    user = User(email="test5@example.com", username="testuser5")
    session.add(user)
    session.commit()
    session.refresh(user)

    # Create a task
    task = Task(title="Toggle Task", completed=False, user_id=user.id)
    session.add(task)
    session.commit()
    session.refresh(task)

    # Toggle task completion
    response = client.patch(f"/api/users/{user.id}/tasks/{task.id}/complete")

    assert response.status_code == 200
    data = response.json()
    assert data["completed"] is True


def test_user_isolation(client: TestClient, session: Session):
    # Create two users
    user1 = User(email="user1@example.com", username="user1")
    user2 = User(email="user2@example.com", username="user2")
    session.add(user1)
    session.add(user2)
    session.commit()
    session.refresh(user1)
    session.refresh(user2)

    # Create a task for user1
    task = Task(title="User1's Task", user_id=user1.id)
    session.add(task)
    session.commit()
    session.refresh(task)

    # Try to access user1's task as user2 (should fail)
    response = client.get(f"/api/users/{user2.id}/tasks/{task.id}")

    assert response.status_code == 404