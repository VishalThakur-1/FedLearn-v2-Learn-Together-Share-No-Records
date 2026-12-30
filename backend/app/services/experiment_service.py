"""
Reading experiments out of the database and shaping them into JSON-friendly
dictionaries for the frontend (home page, history, CSV export).
"""
import csv
import json
import re

from fastapi import HTTPException
from sqlalchemy import func

from app.core.config import EXPORT_DIR
from app.models import Experiment, RoundMetric, SimulationConfig


def iso(dt):
    """SQLite returns naive datetimes; they are UTC, so tag them with 'Z' for the browser."""
    return dt.isoformat() + "Z" if dt else None


def get_or_404(db, experiment_id):
    exp = db.get(Experiment, experiment_id)
    if exp is None:
        raise HTTPException(status_code=404, detail=f"Experiment {experiment_id} not found")
    return exp


def summary(exp):
    cfg = exp.config
    return {
        "id": exp.id, "name": exp.name, "status": exp.status, "error": exp.error,
        "created_at": iso(exp.created_at), "finished_at": iso(exp.finished_at),
        "dataset": cfg.dataset, "dataset_name": exp.dataset.name,
        "n_clients": cfg.n_clients, "total_rounds": cfg.rounds, "current_round": exp.current_round,
        "distribution": cfg.distribution,
        "final_accuracy": exp.final_accuracy, "final_loss": exp.final_loss, "final_f1": exp.final_f1,
        "duration_sec": exp.duration_sec, "total_comm_bytes": exp.total_comm_bytes,
        "central_accuracy": exp.central_accuracy, "central_loss": exp.central_loss,
        "central_f1": exp.central_f1, "central_duration_sec": exp.central_duration_sec,
    }


def config_dict(cfg):
    return {c.name: getattr(cfg, c.name) for c in SimulationConfig.__table__.columns
            if c.name not in ("id", "experiment_id")}


def round_dicts(exp):
    return [{"round": r.round, "accuracy": r.accuracy, "loss": r.loss, "precision": r.precision,
             "recall": r.recall, "f1": r.f1, "duration_sec": r.duration_sec,
             "participating_clients": r.participating_clients, "comm_bytes": r.comm_bytes}
            for r in exp.rounds]


def client_dicts(exp):
    return [{"round": c.round, "client_id": c.client_id, "samples": c.samples, "local_loss": c.local_loss}
            for c in exp.clients]


def detail(exp):
    data = summary(exp)
    data["config"] = config_dict(exp.config)
    data["partition"] = json.loads(exp.partition_summary) if exp.partition_summary else None
    return data


def metrics(exp):
    return {"rounds": round_dicts(exp), "clients": client_dicts(exp)}


def list_experiments(db):
    rows = db.query(Experiment).order_by(Experiment.id.desc()).all()
    return [summary(e) for e in rows]


def delete_experiment(db, experiment_id):
    exp = get_or_404(db, experiment_id)
    if exp.status in ("queued", "running"):
        raise HTTPException(status_code=409, detail="Wait for the simulation to finish before deleting it.")
    db.delete(exp)       # cascade removes config, round metrics and client metrics
    db.commit()


def export_csv(exp):
    """Write per-round metrics (+ the experiment settings) to a CSV file and return its path."""
    cfg = exp.config
    columns = ["experiment_id", "experiment_name", "dataset", "distribution", "n_clients", "local_epochs",
               "batch_size", "seed", "round", "accuracy", "loss", "precision", "recall", "f1",
               "duration_sec", "participating_clients", "comm_bytes"]
    safe = re.sub(r"[^A-Za-z0-9_-]+", "_", exp.name).strip("_") or "experiment"
    path = EXPORT_DIR / f"experiment_{exp.id}_{safe}.csv"
    with open(path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=columns)
        writer.writeheader()
        for r in round_dicts(exp):
            writer.writerow({
                "experiment_id": exp.id, "experiment_name": exp.name, "dataset": cfg.dataset,
                "distribution": cfg.distribution, "n_clients": cfg.n_clients,
                "local_epochs": cfg.local_epochs, "batch_size": cfg.batch_size, "seed": cfg.seed, **r,
            })
    return path


def dashboard(db):
    """Module 1: the numbers on the home screen."""
    total = db.query(func.count(Experiment.id)).scalar() or 0
    completed = db.query(func.count(Experiment.id)).filter(Experiment.status == "completed").scalar() or 0
    clients = db.query(func.coalesce(func.sum(SimulationConfig.n_clients), 0)).scalar() or 0
    rounds_done = db.query(func.count(RoundMetric.id)).scalar() or 0
    latest = (db.query(Experiment).filter(Experiment.status == "completed")
              .order_by(Experiment.id.desc()).first())
    recent = db.query(Experiment).order_by(Experiment.id.desc()).limit(5).all()
    return {
        "total_simulations": total,
        "completed_experiments": completed,
        "total_clients": int(clients),
        "completed_rounds": rounds_done,
        "latest_accuracy": latest.final_accuracy if latest else None,
        "latest_loss": latest.final_loss if latest else None,
        "latest_experiment": summary(latest) if latest else None,
        "latest_rounds": round_dicts(latest) if latest else [],
        "recent": [summary(e) for e in recent],
    }
