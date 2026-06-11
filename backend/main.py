"""Run the FastAPI server."""
import uvicorn

from app.config import settings

if __name__ == "__main__":
    uvicorn.run(
        "app:app",
        host=settings.server_host,
        port=settings.server_port,
        reload=True,
    )
