"""Application entry point for the task manager prototype."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import tasks_router
import uvicorn


def create_app() -> FastAPI:
    """Create and configure the FastAPI application instance."""
    application = FastAPI(
        title="Task Manager Prototype",
        description="A simple API for managing tasks.",
        version="0.1.0",
    )
    application.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://127.0.0.1:5173",
            "http://localhost:5173",
        ],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @application.get("/")
    async def read_root() -> dict[str, str]:
        """Return a simple health-style response for the API root."""

        return {"message": "Task Manager API is running."}

    application.include_router(tasks_router)

    return application


app = create_app()


if __name__ == "__main__":
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
