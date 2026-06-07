"""Tests for task API routes."""

from fastapi.testclient import TestClient

from main import app
from services import reset_task_store

client = TestClient(app)


def setup_function() -> None:
    """Clear the task store before each route test."""

    reset_task_store()


def teardown_function() -> None:
    """Clear the task store after each route test."""

    reset_task_store()


def test_list_tasks_route_returns_created_tasks() -> None:
    """Listing tasks should return all stored tasks."""

    create_response = client.post(
        "/tasks/",
        json={
            "title": "Write release plan",
            "description": "Collect the milestones for the release board.",
        },
    )

    list_response = client.get("/tasks/")

    assert create_response.status_code == 201
    assert list_response.status_code == 200
    assert len(list_response.json()) == 1
    assert "created_at" in list_response.json()[0]
    assert list_response.json()[0]["pinned"] is False


def test_create_task_route_validates_payload_lengths() -> None:
    """Creating a task with short fields should return a validation error."""

    response = client.post(
        "/tasks/",
        json={
            "title": "No",
            "description": "tiny",
        },
    )

    assert response.status_code == 422


def test_seed_tasks_route_creates_batch() -> None:
    """Seeding tasks should create the requested sample batch."""

    response = client.post("/tasks/seed", json={"count": 5})
    list_response = client.get("/tasks/")

    assert response.status_code == 201
    assert response.json()["created_count"] == 5
    assert response.json()["total_tasks"] == 5
    assert len(list_response.json()) == 5


def test_update_task_route_returns_updated_task() -> None:
    """Updating a task should return the changed title and description."""

    create_response = client.post(
        "/tasks/",
        json={
            "title": "Draft notes",
            "description": "Prepare notes for the weekly check-in meeting.",
        },
    )
    task_id = create_response.json()["id"]

    update_response = client.put(
        f"/tasks/{task_id}",
        json={
            "title": "Draft meeting notes",
            "description": "Prepare the final notes for the weekly check-in meeting.",
        },
    )

    assert update_response.status_code == 200
    assert update_response.json()["title"] == "Draft meeting notes"


def test_update_task_route_returns_not_found_for_unknown_task() -> None:
    """Updating an unknown task should return a 404 response."""

    response = client.put(
        "/tasks/missing-task",
        json={
            "title": "Valid title",
            "description": "Valid description for a missing task.",
        },
    )

    assert response.status_code == 404


def test_update_task_status_route_persists_completed_state() -> None:
    """Updating status should persist the requested status value."""

    create_response = client.post(
        "/tasks/",
        json={
            "title": "Demo feature",
            "description": "Prepare the demo flow for the product review.",
        },
    )
    task_id = create_response.json()["id"]

    status_response = client.patch(
        f"/tasks/{task_id}/status",
        json={"status": "completed"},
    )

    assert status_response.status_code == 200
    assert status_response.json()["status"] == "completed"


def test_update_task_status_route_validates_status_values() -> None:
    """Updating status with an invalid value should return a validation error."""

    create_response = client.post(
        "/tasks/",
        json={
            "title": "Prepare board",
            "description": "Organize the visible cards for the board.",
        },
    )
    task_id = create_response.json()["id"]

    status_response = client.patch(
        f"/tasks/{task_id}/status",
        json={"status": "paused"},
    )

    assert status_response.status_code == 422


def test_update_task_pin_route_persists_pinned_state() -> None:
    """Updating pin state should persist the requested pinned value."""

    create_response = client.post(
        "/tasks/",
        json={
            "title": "Pin board card",
            "description": "Make sure this task stays at the top of the list.",
        },
    )
    task_id = create_response.json()["id"]

    pin_response = client.patch(
        f"/tasks/{task_id}/pin",
        json={"pinned": True},
    )

    assert pin_response.status_code == 200
    assert pin_response.json()["pinned"] is True


def test_delete_task_route_removes_task() -> None:
    """Deleting a task should return the deleted task and remove it from listing."""

    create_response = client.post(
        "/tasks/",
        json={
            "title": "Clean docs",
            "description": "Remove outdated notes from the task documentation.",
        },
    )
    task_id = create_response.json()["id"]

    delete_response = client.delete(f"/tasks/{task_id}")
    list_response = client.get("/tasks/")

    assert delete_response.status_code == 200
    assert delete_response.json()["id"] == task_id
    assert list_response.json() == []


def test_delete_task_route_returns_not_found_for_unknown_task() -> None:
    """Deleting an unknown task should return a 404 response."""

    response = client.delete("/tasks/missing-task")

    assert response.status_code == 404
