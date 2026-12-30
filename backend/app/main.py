"""
FedLearn backend entry point.   Start it with:   uvicorn app.main:app --reload
Interactive API docs appear at:   http://localhost:8000/docs
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.core.config import CORS_ORIGINS
from app.database.session import SessionLocal, init_db
from app.services import dataset_service, simulation_service


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Runs once at startup: create tables, add dataset rows, clean up interrupted runs.
    init_db()
    db = SessionLocal()
    try:
        dataset_service.seed_datasets(db)
        simulation_service.mark_interrupted_runs(db)
    finally:
        db.close()
    yield


app = FastAPI(title="FedLearn API", version="1.0.0",
              description="Federated Learning simulation framework", lifespan=lifespan)

app.add_middleware(CORSMiddleware, allow_origins=CORS_ORIGINS, allow_methods=["*"], allow_headers=["*"])
app.include_router(api_router)


@app.get("/")
def root():
    return {"app": "FedLearn", "docs": "/docs"}
