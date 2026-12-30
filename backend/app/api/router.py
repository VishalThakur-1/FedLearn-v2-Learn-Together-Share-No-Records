"""Collects every route file under one /api prefix."""
from fastapi import APIRouter

from app.api.routes import dashboard, datasets, experiments, simulations

api_router = APIRouter(prefix="/api")
for module in (dashboard, datasets, simulations, experiments):
    api_router.include_router(module.router)
