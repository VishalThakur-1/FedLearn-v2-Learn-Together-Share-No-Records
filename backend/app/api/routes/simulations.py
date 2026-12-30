from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.schemas.simulation import SimulationCreate
from app.services import experiment_service, simulation_service

router = APIRouter(prefix="/simulations", tags=["simulations"])


@router.post("", status_code=201)
def start_simulation(payload: SimulationCreate, db: Session = Depends(get_db)):
    """Validate (automatic), save, and start the simulation in the background."""
    exp = simulation_service.create_experiment(db, payload)
    simulation_service.launch(exp.id)
    return experiment_service.detail(exp)


@router.get("/{experiment_id}")
def get_simulation(experiment_id: int, db: Session = Depends(get_db)):
    """Status + progress. The frontend polls this while a simulation runs."""
    return experiment_service.detail(experiment_service.get_or_404(db, experiment_id))


@router.get("/{experiment_id}/metrics")
def get_simulation_metrics(experiment_id: int, db: Session = Depends(get_db)):
    return experiment_service.metrics(experiment_service.get_or_404(db, experiment_id))
