"""Task management API routes."""

from fastapi import APIRouter, HTTPException, status

from schemas import (
    TaskCreate,
    TaskPinUpdate,
    TaskResponse,
    TaskSeedRequest,
    TaskSeedResponse,
    TaskStatusUpdate,
    TaskUpdate,
)
from services import (
    TaskNotFoundError,
    create_task,
    delete_task,
    list_tasks,
    seed_tasks,
    update_task,
    update_task_pin,
    update_task_status,
)

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("/", response_model=list[TaskResponse], status_code=status.HTTP_200_OK)
async def list_tasks_route() -> list[TaskResponse]:
    """Return all tasks for the React application."""

    return list_tasks()


@router.post("/", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
async def create_task_route(task_data: TaskCreate) -> TaskResponse:
    """Create a task from validated UI data."""

    return create_task(task_data)


@router.post("/seed", response_model=TaskSeedResponse, status_code=status.HTTP_201_CREATED)
async def seed_tasks_route(task_data: TaskSeedRequest) -> TaskSeedResponse:
    """Generate demo tasks for frontend performance testing."""

    return seed_tasks(task_data.count)


@router.put("/{task_id}", response_model=TaskResponse, status_code=status.HTTP_200_OK)
async def update_task_route(task_id: str, task_data: TaskUpdate) -> TaskResponse:
    """Update a task by its identifier."""

    try:
        return update_task(task_id, task_data)
    except TaskNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error


@router.patch("/{task_id}/status", response_model=TaskResponse, status_code=status.HTTP_200_OK)
async def update_task_status_route(
    task_id: str, task_data: TaskStatusUpdate
) -> TaskResponse:
    """Update only the status field for a task."""

    try:
        return update_task_status(task_id, task_data)
    except TaskNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error


@router.patch("/{task_id}/pin", response_model=TaskResponse, status_code=status.HTTP_200_OK)
async def update_task_pin_route(task_id: str, task_data: TaskPinUpdate) -> TaskResponse:
    """Update only the pinned field for a task."""

    try:
        return update_task_pin(task_id, task_data)
    except TaskNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error


@router.delete("/{task_id}", response_model=TaskResponse, status_code=status.HTTP_200_OK)
async def delete_task_route(task_id: str) -> TaskResponse:
    """Delete a task by its identifier."""

    try:
        return delete_task(task_id)
    except TaskNotFoundError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        ) from error
