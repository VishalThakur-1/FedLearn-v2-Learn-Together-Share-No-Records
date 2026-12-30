from fastapi import APIRouter, Depends
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.services import experiment_service as svc

router = APIRouter(prefix="/experiments", tags=["experiments"])


@router.get("")
def list_experiments(db: Session = Depends(get_db)):
    return svc.list_experiments(db)


@router.get("/{experiment_id}")
def get_experiment(experiment_id: int, db: Session = Depends(get_db)):
    exp = svc.get_or_404(db, experiment_id)
    return {**svc.detail(exp), **svc.metrics(exp)}


@router.delete("/{experiment_id}", status_code=204)
def delete_experiment(experiment_id: int, db: Session = Depends(get_db)):
    svc.delete_experiment(db, experiment_id)


@router.get("/{experiment_id}/export")
def export_experiment(experiment_id: int, db: Session = Depends(get_db)):
    path = svc.export_csv(svc.get_or_404(db, experiment_id))
    return FileResponse(path, media_type="text/csv", filename=path.name)
