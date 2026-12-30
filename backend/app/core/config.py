"""
Central place for settings (paths, database file, allowed web origins).

Why a config file?  Instead of scattering "magic strings" through the code,
every setting lives here.
"""
import os
from pathlib import Path

# __file__ = backend/app/core/config.py  ->  parents[2] = backend/
BACKEND_DIR = Path(__file__).resolve().parents[2]
PROJECT_DIR = BACKEND_DIR.parent

DB_DIR = PROJECT_DIR / "database"
DB_DIR.mkdir(exist_ok=True)

# The database is one ordinary file. Delete it any time to start from a clean slate.
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{(DB_DIR / 'fedlearn_v2.db').as_posix()}")

EXPORT_DIR = BACKEND_DIR / "experiments"   # exported CSV files are saved here
EXPORT_DIR.mkdir(exist_ok=True)

CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")]
