"""Service helpers for managing tasks in memory."""

from datetime import datetime, timezone
from random import Random
from time import perf_counter
from uuid import uuid4

from schemas import (
    TaskCreate,
    TaskPinUpdate,
    TaskResponse,
    TaskSeedResponse,
    TaskStatusUpdate,
    TaskUpdate,
)

_TASK_STORE: dict[str, TaskResponse] = {}
_RANDOM_GENERATOR = Random()
_TITLE_WORDS = [
    "Launch",
    "Design",
    "Review",
    "Prepare",
    "Update",
    "Track",
    "Document",
    "Refine",
    "Deliver",
    "Organize",
]
_OBJECT_WORDS = [
    "dashboard",
    "workflow",
    "prototype",
    "backlog",
    "release",
    "summary",
    "report",
    "board",
    "checklist",
    "milestone",
]
_DESCRIPTION_PHRASES = [
    "Coordinate the final details with the rest of the team.",
    "Capture the important notes needed for the next review.",
    "Make sure the implementation is ready for handoff and validation.",
    "Gather the main requirements before the next planning session.",
    "Confirm the visible result matches the expected product behavior.",
]


class TaskNotFoundError(Exception):
    """Raised when a task identifier does not exist in the in-memory store."""


def list_tasks() -> list[TaskResponse]:
    """Return all stored tasks in creation order."""

    return [task.model_copy(deep=True) for task in _TASK_STORE.values()]


def create_task(task_data: TaskCreate) -> TaskResponse:
    """Create a new task with default status and metadata, then store it in memory."""

    task = _build_task_response(task_data.title, task_data.description)
    _TASK_STORE[task.id] = task
    return task.model_copy(deep=True)


def update_task(task_id: str, task_data: TaskUpdate) -> TaskResponse:
    """Update the title and description for an existing task."""

    existing_task = _get_task_or_raise(task_id)
    updated_task = existing_task.model_copy(
        update={
            "title": task_data.title,
            "description": task_data.description,
        }
    )
    _TASK_STORE[task_id] = updated_task
    return updated_task.model_copy(deep=True)


def update_task_status(task_id: str, task_data: TaskStatusUpdate) -> TaskResponse:
    """Update only the status for an existing task."""

    existing_task = _get_task_or_raise(task_id)
    updated_task = existing_task.model_copy(update={"status": task_data.status})
    _TASK_STORE[task_id] = updated_task
    return updated_task.model_copy(deep=True)


def update_task_pin(task_id: str, task_data: TaskPinUpdate) -> TaskResponse:
    """Update only the pinned state for an existing task."""

    existing_task = _get_task_or_raise(task_id)
    updated_task = existing_task.model_copy(update={"pinned": task_data.pinned})
    _TASK_STORE[task_id] = updated_task
    return updated_task.model_copy(deep=True)


def delete_task(task_id: str) -> TaskResponse:
    """Remove a task from memory and return the deleted task data."""

    deleted_task = _TASK_STORE.pop(task_id, None)
    if deleted_task is None:
        raise TaskNotFoundError(f"Task '{task_id}' was not found.")

    return deleted_task.model_copy(deep=True)


def seed_tasks(count: int) -> TaskSeedResponse:
    """Generate a batch of sample tasks for frontend performance testing."""

    start_time = perf_counter()

    for _ in range(count):
        task = _build_task_response(
            title=_build_random_title(),
            description=_build_random_description(),
        )
        _TASK_STORE[task.id] = task

    duration_ms = round((perf_counter() - start_time) * 1000, 2)
    return TaskSeedResponse(
        created_count=count,
        total_tasks=len(_TASK_STORE),
        duration_ms=duration_ms,
    )


def reset_task_store() -> None:
    """Clear the in-memory task store for isolated test execution."""

    _TASK_STORE.clear()


def _get_task_or_raise(task_id: str) -> TaskResponse:
    """Return a stored task or raise a not-found error for unknown identifiers."""

    existing_task = _TASK_STORE.get(task_id)
    if existing_task is None:
        raise TaskNotFoundError(f"Task '{task_id}' was not found.")

    return existing_task


def _build_task_response(title: str, description: str) -> TaskResponse:
    """Create a task response object with generated metadata."""

    return TaskResponse(
        id=str(uuid4()),
        title=title,
        description=description,
        status="active",
        pinned=False,
        created_at=datetime.now(timezone.utc),
    )


def _build_random_title() -> str:
    """Create a valid random title for generated sample tasks."""

    return f"{_RANDOM_GENERATOR.choice(_TITLE_WORDS)} {_RANDOM_GENERATOR.choice(_OBJECT_WORDS)}"


def _build_random_description() -> str:
    """Create a valid random description for generated sample tasks."""

    return " ".join(
        [
            _RANDOM_GENERATOR.choice(_DESCRIPTION_PHRASES),
            _RANDOM_GENERATOR.choice(_DESCRIPTION_PHRASES),
        ]
    )
