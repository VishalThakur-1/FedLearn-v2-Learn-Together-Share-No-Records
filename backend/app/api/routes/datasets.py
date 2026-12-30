from fastapi import APIRouter

from app.services import dataset_service

router = APIRouter(prefix="/datasets", tags=["datasets"])


@router.get("")
def get_datasets():
    return dataset_service.list_datasets()
