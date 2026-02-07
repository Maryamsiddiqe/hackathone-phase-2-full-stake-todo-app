from fastapi import HTTPException, status


class TodoException(HTTPException):
    """Base exception for todo-related errors."""
    pass


class UserNotFoundException(TodoException):
    """Raised when a user is not found."""
    def __init__(self, user_id: int):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User with ID {user_id} not found"
        )


class TaskNotFoundException(TodoException):
    """Raised when a task is not found."""
    def __init__(self, task_id: int):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Task with ID {task_id} not found"
        )


class UnauthorizedAccessException(TodoException):
    """Raised when a user tries to access resources they don't own."""
    def __init__(self):
        super().__init__(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Access denied: Resource not found or access not permitted"
        )