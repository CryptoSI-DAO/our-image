"""OurImage Backend — FastAPI application."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.routes import auth, instagram, upload, users
from app.services.supabase import init_supabase


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    init_supabase()
    yield


app = FastAPI(
    title="OurImage API",
    description="Archive Instagram images permanently on Arweave",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(instagram.router, prefix="/api/instagram", tags=["instagram"])
app.include_router(upload.router, prefix="/api", tags=["upload"])
app.include_router(users.router, prefix="/api", tags=["users"])


@app.get("/api/health")
async def health():
    return {"status": "ok", "service": "our-image"}
