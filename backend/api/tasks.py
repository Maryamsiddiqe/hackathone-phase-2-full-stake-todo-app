from fastapi import APIRouter, Depends, HTTPException, status, Request
from typing import List, Optional
from sqlmodel import Session, select, func
from app.database.session import get_session
from models.task import Task, TaskCreate, TaskUpdate
from models.user import User
from schemas.task import TaskResponse, TaskCreate as TaskCreateSchema, TaskUpdate as TaskUpdateSchema
from pydantic import BaseModel
from app.exceptions import UserNotFoundException, TaskNotFoundException, UnauthorizedAccessException
from app.models.auth_user import AuthenticatedUser
import logging

# Set up logger
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/users", tags=["tasks"])


class PaginatedTasksResponse(BaseModel):
    tasks: List[TaskResponse]
    total: int
    offset: int
    limit: int


@router.get("/{user_id}/tasks", response_model=PaginatedTasksResponse)
def list_user_tasks(
    user_id: int,
    request: Request,  # Fixed: Remove default None
    session: Session = Depends(get_session),
    completed: Optional[bool] = None,
    limit: int = 50,
    offset: int = 0
):
    """
    Retrieve all tasks associated with a particular user.
    """
    try:
        # Verify the user_id matches the authenticated user
        authenticated_user = getattr(request.state, 'user', None)
        if not authenticated_user or str(authenticated_user.user_id) != str(user_id):
            logger.warning(f"Unauthorized access attempt to user {user_id}'s tasks by user {getattr(authenticated_user, 'user_id', 'unknown')}")
            raise UnauthorizedAccessException()

        # Verify user exists
        user = session.get(User, user_id)
        if not user:
            logger.warning(f"Attempt to access tasks for non-existent user ID: {user_id}")
            raise UserNotFoundException(user_id)

        # Build query with user isolation
        query = select(Task).where(Task.user_id == user_id)

        # Apply optional filters
        if completed is not None:
            query = query.where(Task.completed == completed)

        # Count total records for pagination metadata
        count_query = select(func.count(Task.id)).where(Task.user_id == user_id)
        if completed is not None:
            count_query = count_query.where(Task.completed == completed)

        total = session.exec(count_query).one()

        # Apply pagination
        query = query.offset(offset).limit(limit)

        tasks = session.exec(query).all()

        logger.info(f"Fetched {len(tasks)} tasks for user ID: {user_id}")

        # Return paginated response with metadata
        return PaginatedTasksResponse(
            tasks=tasks,
            total=total,
            offset=offset,
            limit=limit
        )
    except Exception as e:
        logger.error(f"CRITICAL ERROR in list_user_tasks: {type(e).__name__}: {str(e)}")
        import traceback
        logger.error(f"Traceback: {traceback.format_exc()}")
        raise


@router.post("/{user_id}/tasks", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task_for_user(
    user_id: int,
    task_data: TaskCreateSchema,
    request: Request,  # Fixed: Remove default None
    session: Session = Depends(get_session)
):
    """
    Create a new task associated with a specific user.
    """
    # Verify the user_id matches the authenticated user
    authenticated_user = getattr(request.state, 'user', None)
    if not authenticated_user or str(authenticated_user.user_id) != str(user_id):
        logger.warning(f"Unauthorized access attempt to create task for user {user_id} by user {getattr(authenticated_user, 'user_id', 'unknown')}")
        raise UnauthorizedAccessException()

    # Verify user exists
    user = session.get(User, user_id)
    if not user:
        logger.warning(f"Attempt to create task for non-existent user ID: {user_id}")
        raise UserNotFoundException(user_id)

    # Verify that the user_id in the request matches the path parameter
    if task_data.user_id != user_id:
        logger.warning(f"Mismatched user_id in request body ({task_data.user_id}) and path ({user_id})")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User ID in request body must match the user ID in the path"
        )

    # Create task
    try:
        # Convert Pydantic schema to dict, then create SQLModel Task
        task_dict = task_data.model_dump()
        task = Task(**task_dict)
        session.add(task)
        session.commit()
        session.refresh(task)

        logger.info(f"Created task ID: {task.id} for user ID: {user_id}")
        return task
    except Exception as e:
        logger.error(f"Error creating task for user ID: {user_id}, error: {str(e)}")
        session.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create task: {str(e)}"
        )


@router.get("/{user_id}/tasks/{task_id}", response_model=TaskResponse)
def get_specific_task(
    user_id: int,
    task_id: int,
    request: Request,  # Fixed: Remove default None
    session: Session = Depends(get_session)
):
    """
    Retrieve a specific task for a user.
    """
    # Verify the user_id matches the authenticated user
    authenticated_user = getattr(request.state, 'user', None)
    if not authenticated_user or str(authenticated_user.user_id) != str(user_id):
        logger.warning(f"Unauthorized access attempt to task for user {user_id} by user {getattr(authenticated_user, 'user_id', 'unknown')}")
        raise UnauthorizedAccessException()

    # Verify user exists
    user = session.get(User, user_id)
    if not user:
        logger.warning(f"Attempt to access task for non-existent user ID: {user_id}")
        raise UserNotFoundException(user_id)

    # Get the task and verify it belongs to the user
    task = session.get(Task, task_id)
    if not task:
        logger.warning(f"Attempt to access non-existent task ID: {task_id}")
        raise TaskNotFoundException(task_id)

    if task.user_id != user_id:
        logger.warning(f"Unauthorized access attempt to task {task_id} by user {user_id}")
        raise UnauthorizedAccessException()

    logger.info(f"Retrieved task ID: {task_id} for user ID: {user_id}")
    return task


@router.put("/{user_id}/tasks/{task_id}", response_model=TaskResponse)
def update_specific_task(
    user_id: int,
    task_id: int,
    task_update: TaskUpdateSchema,
    request: Request,  # Fixed: Remove default None
    session: Session = Depends(get_session)
):
    """
    Update a specific task for a user.
    """
    # Verify the user_id matches the authenticated user
    authenticated_user = getattr(request.state, 'user', None)
    if not authenticated_user or str(authenticated_user.user_id) != str(user_id):
        logger.warning(f"Unauthorized access attempt to update task for user {user_id} by user {getattr(authenticated_user, 'user_id', 'unknown')}")
        raise UnauthorizedAccessException()

    # Verify user exists
    user = session.get(User, user_id)
    if not user:
        logger.warning(f"Attempt to update task for non-existent user ID: {user_id}")
        raise UserNotFoundException(user_id)

    # Get the task and verify it belongs to the user
    task = session.get(Task, task_id)
    if not task:
        logger.warning(f"Attempt to update non-existent task ID: {task_id}")
        raise TaskNotFoundException(task_id)

    if task.user_id != user_id:
        logger.warning(f"Unauthorized update attempt to task {task_id} by user {user_id}")
        raise UnauthorizedAccessException()

    # Update task
    try:
        update_data = task_update.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(task, field, value)

        session.add(task)
        session.commit()
        session.refresh(task)

        logger.info(f"Updated task ID: {task_id} for user ID: {user_id}")
        return task
    except Exception as e:
        logger.error(f"Error updating task ID: {task_id}, error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update task"
        )


@router.delete("/{user_id}/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_specific_task(
    user_id: int,
    task_id: int,
    request: Request,  # Fixed: Remove default None
    session: Session = Depends(get_session)
):
    """
    Delete a specific task for a user.
    """
    # Verify the user_id matches the authenticated user
    authenticated_user = getattr(request.state, 'user', None)
    if not authenticated_user or str(authenticated_user.user_id) != str(user_id):
        logger.warning(f"Unauthorized access attempt to delete task for user {user_id} by user {getattr(authenticated_user, 'user_id', 'unknown')}")
        raise UnauthorizedAccessException()

    # Verify user exists
    user = session.get(User, user_id)
    if not user:
        logger.warning(f"Attempt to delete task for non-existent user ID: {user_id}")
        raise UserNotFoundException(user_id)

    # Get the task and verify it belongs to the user
    task = session.get(Task, task_id)
    if not task:
        logger.warning(f"Attempt to delete non-existent task ID: {task_id}")
        raise TaskNotFoundException(task_id)

    if task.user_id != user_id:
        logger.warning(f"Unauthorized deletion attempt to task {task_id} by user {user_id}")
        raise UnauthorizedAccessException()

    # Delete task
    try:
        session.delete(task)
        session.commit()

        logger.info(f"Deleted task ID: {task_id} for user ID: {user_id}")
    except Exception as e:
        logger.error(f"Error deleting task ID: {task_id}, error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete task"
        )


@router.patch("/{user_id}/tasks/{task_id}/complete", response_model=TaskResponse)
def toggle_task_completion(
    user_id: int,
    task_id: int,
    request: Request,  # Fixed: Remove default None
    session: Session = Depends(get_session),
    completed_data: dict = {}
):
    """
    Toggle the completion status of a specific task.
    """
    # Verify the user_id matches the authenticated user
    authenticated_user = getattr(request.state, 'user', None)
    if not authenticated_user or str(authenticated_user.user_id) != str(user_id):
        logger.warning(f"Unauthorized access attempt to toggle completion for user {user_id} by user {getattr(authenticated_user, 'user_id', 'unknown')}")
        raise UnauthorizedAccessException()

    # Verify user exists
    user = session.get(User, user_id)
    if not user:
        logger.warning(f"Attempt to toggle completion for non-existent user ID: {user_id}")
        raise UserNotFoundException(user_id)

    # Get the task and verify it belongs to the user
    task = session.get(Task, task_id)
    if not task:
        logger.warning(f"Attempt to toggle completion for non-existent task ID: {task_id}")
        raise TaskNotFoundException(task_id)

    if task.user_id != user_id:
        logger.warning(f"Unauthorized toggle attempt to task {task_id} by user {user_id}")
        raise UnauthorizedAccessException()

    # Update completion status
    try:
        if "completed" in completed_data:
            task.completed = completed_data["completed"]
        else:
            task.completed = not task.completed  # Toggle if no value provided

        session.add(task)
        session.commit()
        session.refresh(task)

        logger.info(f"Toggled completion status for task ID: {task_id}, new status: {task.completed}")
        return task
    except Exception as e:
        logger.error(f"Error toggling completion for task ID: {task_id}, error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update task completion status"
        )