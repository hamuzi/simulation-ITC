"""Tests for task service business logic."""

import pytest

from schemas import TaskCreate, TaskPinUpdate, TaskStatusUpdate, TaskUpdate
from services import (
    TaskNotFoundError,
    create_task,
    delete_task,
    list_tasks,
    reset_task_store,
    seed_tasks,
    update_task,
    update_task_pin,
    update_task_status,
)


@pytest.fixture(autouse=True)
def clear_task_store() -> None:
    """Reset the in-memory store before and after each test."""

    reset_task_store()
    yield
    reset_task_store()


def test_create_task_sets_default_fields_and_returns_task_data() -> None:
    """Creating a task should store metadata and set the default task fields."""

    created_task = create_task(
        TaskCreate(title="Write docs", description="Prepare the API onboarding notes.")
    )

    assert created_task.id
    assert created_task.status == "active"
    assert created_task.pinned is False
    assert created_task.created_at is not None
    assert created_task.title == "Write docs"
    assert created_task.description == "Prepare the API onboarding notes."


def test_list_tasks_returns_created_tasks_in_order() -> None:
    """Listing tasks should return the current tasks in creation order."""

    first_task = create_task(
        TaskCreate(title="First task", description="Document the first sample task.")
    )
    second_task = create_task(
        TaskCreate(title="Second task", description="Document the second sample task.")
    )

    stored_tasks = list_tasks()

    assert [task.id for task in stored_tasks] == [first_task.id, second_task.id]


def test_update_task_changes_title_and_description() -> None:
    """Updating a task should replace the editable task fields."""

    created_task = create_task(
        TaskCreate(title="Plan sprint", description="Collect stories for next sprint.")
    )

    updated_task = update_task(
        created_task.id,
        TaskUpdate(
            title="Plan next sprint",
            description="Collect and refine stories for the next sprint.",
        ),
    )

    assert updated_task.id == created_task.id
    assert updated_task.status == "active"
    assert updated_task.title == "Plan next sprint"
    assert updated_task.description == "Collect and refine stories for the next sprint."


def test_update_task_status_changes_only_status() -> None:
    """Updating task status should preserve content and change only the status field."""

    created_task = create_task(
        TaskCreate(title="Ship feature", description="Prepare the final release notes.")
    )

    updated_task = update_task_status(
        created_task.id,
        TaskStatusUpdate(status="completed"),
    )

    assert updated_task.id == created_task.id
    assert updated_task.status == "completed"
    assert updated_task.title == "Ship feature"
    assert updated_task.description == "Prepare the final release notes."


def test_update_task_pin_changes_only_pinned_state() -> None:
    """Updating the pinned state should preserve the rest of the task fields."""

    created_task = create_task(
        TaskCreate(title="Review backlog", description="Sort the next batch of stories.")
    )

    updated_task = update_task_pin(
        created_task.id,
        TaskPinUpdate(pinned=True),
    )

    assert updated_task.id == created_task.id
    assert updated_task.pinned is True
    assert updated_task.title == "Review backlog"
    assert updated_task.description == "Sort the next batch of stories."


def test_seed_tasks_generates_requested_batch() -> None:
    """Generating sample tasks should add the requested number to the store."""

    seed_result = seed_tasks(5)
    stored_tasks = list_tasks()

    assert seed_result.created_count == 5
    assert seed_result.total_tasks == 5
    assert seed_result.duration_ms >= 0
    assert len(stored_tasks) == 5


def test_update_task_raises_for_unknown_identifier() -> None:
    """Updating an unknown task should raise a service-level not found error."""

    with pytest.raises(TaskNotFoundError):
        update_task(
            "missing-task",
            TaskUpdate(
                title="Valid title",
                description="Valid description for a missing task.",
            ),
        )


def test_update_task_status_raises_for_unknown_identifier() -> None:
    """Updating status for an unknown task should raise a service-level not found error."""

    with pytest.raises(TaskNotFoundError):
        update_task_status("missing-task", TaskStatusUpdate(status="active"))


def test_update_task_pin_raises_for_unknown_identifier() -> None:
    """Updating pin state for an unknown task should raise a service-level not found error."""

    with pytest.raises(TaskNotFoundError):
        update_task_pin("missing-task", TaskPinUpdate(pinned=True))


def test_delete_task_returns_removed_task() -> None:
    """Deleting a stored task should return the deleted task payload."""

    created_task = create_task(
        TaskCreate(title="Check UI", description="Verify the board state transitions.")
    )

    deleted_task = delete_task(created_task.id)

    assert deleted_task.id == created_task.id
    assert deleted_task.title == "Check UI"
    assert deleted_task.description == "Verify the board state transitions."


def test_delete_task_raises_for_unknown_identifier() -> None:
    """Deleting an unknown task should raise a service-level not found error."""

    with pytest.raises(TaskNotFoundError):
        delete_task("missing-task")
