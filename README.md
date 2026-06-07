# Task Manager Prototype

A small full-stack task manager prototype with a FastAPI backend and a React + Vite frontend.

## Overview

This project lets you:

- create tasks
- edit tasks
- delete tasks
- mark tasks as active or completed
- pin tasks
- seed demo tasks for UI/performance testing

The backend stores data in memory, so tasks reset when the server restarts.

## Tech Stack

- Backend: FastAPI, Pydantic, Uvicorn
- Frontend: React, Vite
- Tests: Pytest

## Project Structure

```text
.
|-- frontend/
|-- routes/
|-- schemas/
|-- services/
|-- tests/
`-- main.py
```

## Backend Setup

From the project root:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install fastapi uvicorn pytest
```

Run the API:

```powershell
python main.py
```

The backend runs at:

```text
http://127.0.0.1:8000
```

## Frontend Setup

Open a second terminal and move into the frontend folder:

```powershell
cd frontend
npm install
npm run dev
```

The frontend runs at:

```text
http://127.0.0.1:5173
```

The frontend expects the API base URL to be:

```text
http://127.0.0.1:8000
```

If needed, you can override it with a Vite environment variable:

```text
VITE_API_BASE_URL
```

## API Endpoints

### Health

- `GET /` - simple API status message

### Tasks

- `GET /tasks/` - list all tasks
- `POST /tasks/` - create a task
- `PUT /tasks/{task_id}` - update title and description
- `PATCH /tasks/{task_id}/status` - update task status
- `PATCH /tasks/{task_id}/pin` - pin or unpin a task
- `DELETE /tasks/{task_id}` - delete a task
- `POST /tasks/seed` - create demo tasks

## Example Request

```http
POST /tasks/
Content-Type: application/json

{
  "title": "Write project README",
  "description": "Add setup and GitHub instructions for the repository."
}
```

## Testing

Run the backend tests from the project root:

```powershell
python -m pytest
```

## Notes

- Task data is not saved to a database.
- Restarting the backend clears all tasks.
- The seed endpoint is useful for demo and performance testing.

## Add This Project To GitHub

If this folder is not already a Git repository, run these commands in the project root:

```powershell
git init
git add .
git commit -m "Initial commit"
```

Then create a new empty repository on GitHub and connect this folder to it:

```powershell
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git branch -M main
git push -u origin main
```

If the GitHub repository already exists and has files in it, pull first before pushing.

## Suggested Next Improvement

Add a `requirements.txt` file for Python dependencies so setup is faster and more repeatable.
