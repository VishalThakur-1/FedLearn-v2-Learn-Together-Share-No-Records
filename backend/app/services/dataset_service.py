"""Module 3 (API side): keep the `datasets` table in sync with the built-in catalog."""
from app.models import Dataset
from app.simulation.training.data import DATASET_CATALOG, describe_dataset


def seed_datasets(db):
    """Insert a row for every catalog dataset that is not in the table yet (runs at startup)."""
    for key in DATASET_CATALOG:
        if db.query(Dataset).filter_by(key=key).first():
            continue
        info = describe_dataset(key)
        db.add(Dataset(key=key, name=info["name"], task_type=info["task_type"],
                       n_samples=info["n_samples"], n_features=info["n_features"],
                       n_classes=info["n_classes"], description=info["description"]))
    db.commit()


def list_datasets():
    return [describe_dataset(key) for key in DATASET_CATALOG]
