"""
Database connection (SQLAlchemy + SQLite).

Three things every SQLAlchemy app needs:
  engine       - the actual connection to the database file
  SessionLocal - a factory that creates "sessions" (a unit of work: read/write/commit)
  Base         - the parent class all table classes inherit from
"""
from sqlalchemy import create_engine, event
from sqlalchemy.orm import declarative_base, sessionmaker

from app.core.config import DATABASE_URL

IS_SQLITE = DATABASE_URL.startswith("sqlite")

# check_same_thread=False: the simulation runs in a background thread, and it needs
# its own session on the same SQLite file.
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False, "timeout": 30} if IS_SQLITE else {},
)

if IS_SQLITE:
    @event.listens_for(engine, "connect")
    def _enable_foreign_keys(dbapi_connection, _record):
        # SQLite ignores FOREIGN KEY rules unless you switch them on per connection.
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)
Base = declarative_base()


def get_db():
    """FastAPI dependency: give each request its own session, always close it."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Create all tables that do not exist yet."""
    from app import models  # noqa: F401  (importing registers the tables on Base)
    Base.metadata.create_all(bind=engine)
