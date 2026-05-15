"""
Database configuration and session management.

Uses SQLAlchemy 2.x with SQLite (the preferred DB for Phase 1 per the spec).
Switching to PostgreSQL is a one-line change in SQLALCHEMY_DATABASE_URL.
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# SQLite database file lives alongside the backend code.
SQLALCHEMY_DATABASE_URL = "sqlite:///./helpdesk.db"

# For PostgreSQL, use something like:
# SQLALCHEMY_DATABASE_URL = "postgresql+psycopg://user:pass@localhost:5432/helpdesk"

# check_same_thread is a SQLite-only concern (FastAPI uses multiple threads).
engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False}
    if SQLALCHEMY_DATABASE_URL.startswith("sqlite")
    else {},
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """FastAPI dependency that yields a DB session and closes it after the request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
