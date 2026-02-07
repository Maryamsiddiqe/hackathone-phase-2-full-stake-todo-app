import pytest
from schemas.user import UserCreate, UserUpdate, UserResponse
from schemas.task import TaskCreate, TaskUpdate, TaskResponse
from datetime import datetime


def test_user_schema_creation():
    user_data = {
        "email": "test@example.com",
        "username": "testuser"
    }

    user = UserCreate(**user_data)

    assert user.email == "test@example.com"
    assert user.username == "testuser"


def test_task_schema_creation():
    task_data = {
        "title": "Test Task",
        "description": "Test Description",
        "completed": False,
        "user_id": 1
    }

    task = TaskCreate(**task_data)

    assert task.title == "Test Task"
    assert task.description == "Test Description"
    assert task.completed is False
    assert task.user_id == 1


def test_task_schema_validation():
    # Test title validation - empty title
    with pytest.raises(ValueError):
        TaskCreate(
            title="",  # Empty title should fail
            completed=False,
            user_id=1
        )

    # Test title validation - too long title
    with pytest.raises(ValueError):
        TaskCreate(
            title="x" * 201,  # Too long title should fail
            completed=False,
            user_id=1
        )

    # Test description validation - too long description
    with pytest.raises(ValueError):
        TaskCreate(
            title="Valid title",
            description="x" * 1001,  # Too long description should fail
            completed=False,
            user_id=1
        )


def test_user_schema_validation():
    # Test email validation
    with pytest.raises(ValueError):
        UserCreate(
            email="invalid-email",  # Invalid email should fail
            username="validuser"
        )

    # Test username validation - too short
    with pytest.raises(ValueError):
        UserCreate(
            email="valid@example.com",
            username="ab"  # Too short username should fail
        )

    # Test username validation - too long
    with pytest.raises(ValueError):
        UserCreate(
            email="valid@example.com",
            username="x" * 101  # Too long username should fail
        )

    # Test username validation - invalid characters
    with pytest.raises(ValueError):
        UserCreate(
            email="valid@example.com",
            username="user@name"  # Invalid character should fail
        )