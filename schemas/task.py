"""Schemas for validating task API input and output."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class TaskBase(BaseModel):
    """Shared task fields validated for incoming UI data."""

    title: str = Field(
        ...,
        min_length=3,
        max_length=50,
        description="Human-readable task title.",
    )
    description: str = Field(
        ...,
        min_length=5,
        max_length=1500,
        description="Detailed task description.",
    )


class TaskCreate(TaskBase):
    """Payload used when creating a new task."""


class TaskUpdate(TaskBase):
    """Payload used when updating an existing task."""


class TaskStatusUpdate(BaseModel):
    """Payload used when updating only the task status."""

    status: Literal["active", "completed"] = Field(
        ...,
        description="Current task state.",
    )


class TaskPinUpdate(BaseModel):
    """Payload used when updating only the pinned state."""

    pinned: bool = Field(..., description="Whether the task is pinned.")


class TaskSeedRequest(BaseModel):
    """Payload used when generating a batch of sample tasks."""

    count: int = Field(
        default=1000,
        ge=1,
        le=5000,
        description="Number of demo tasks to generate.",
    )


class TaskSeedResponse(BaseModel):
    """Summary returned after generating sample tasks."""

    created_count: int = Field(..., description="Number of tasks that were created.")
    total_tasks: int = Field(..., description="Total number of tasks now in the store.")
    duration_ms: float = Field(..., description="Backend generation time in milliseconds.")


class TaskResponse(TaskBase):
    """Task data returned by the API."""

    id: str = Field(..., description="Unique identifier for the task.")
    status: Literal["active", "completed"] = Field(
        ...,
        description="Current task state.",
    )
    pinned: bool = Field(..., description="Whether the task is pinned.")
    created_at: datetime = Field(..., description="UTC creation timestamp for the task.")
