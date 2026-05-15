"""
FastAPI application entry point.

- Configures CORS so the Vite frontend (http://localhost:5173) can call the API
- Mounts the /tickets and /search routers
- Adds a /stats endpoint that powers the dashboard
- Installs a generic exception handler for unexpected errors
"""

import logging
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from database import Base, engine, get_db
from routers import tickets as tickets_router
from services.stats import ticket_summary

import models  # noqa: F401 - ensure models are registered with Base before create_all

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("helpdesk")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Create tables on startup. In production you'd use Alembic migrations."""
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables ensured.")
    yield


app = FastAPI(
    title="Helpdesk Ticket Management System",
    description="Phase 1 — REST API for ticket CRUD and search.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allow the Vite dev server by default.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    """Catch-all so the client always sees JSON, never an HTML 500 page."""
    logger.exception("Unhandled error on %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"},
    )


@app.get("/", tags=["health"])
def root():
    return {
        "service": "Helpdesk Ticket Management System",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health", tags=["health"])
def health():
    return {"status": "ok"}


@app.get("/stats", tags=["stats"])
def stats(db: Session = Depends(get_db)):
    """Aggregated counts and recent tickets for the dashboard page."""
    return ticket_summary(db)


# Register ticket CRUD + search routes.
app.include_router(tickets_router.router)
