"""
The glue between the web API, the database and the simulation engine.

Flow:  POST /api/simulations
         -> create_experiment()   saves Experiment + SimulationConfig (status "queued")
         -> launch()              starts a background thread so the HTTP request returns at once
         -> _run()                (in the thread) loads data, splits it, trains, saves every
                                  round into the database as soon as it finishes
The frontend polls the API, so charts update live while _run() is still working.
"""
import json
import logging
import threading
import time
from datetime import datetime, timezone

import numpy as np

from app.database.session import SessionLocal
from app.models import ClientMetric, Dataset, Experiment, RoundMetric, SimulationConfig
from app.schemas.simulation import SimulationCreate
from app.simulation.clients.partition import make_partitions
from app.simulation.config import SimConfig
from app.simulation.server.server import build_clients, run_federated
from app.simulation.training.centralized import run_centralized
from app.simulation.training.data import load_dataset

log = logging.getLogger("fedlearn")

# Only one simulation trains at a time; the others wait in the "queued" state.
_RUN_LOCK = threading.Lock()


def create_experiment(db, payload: SimulationCreate):
    dataset = db.query(Dataset).filter_by(key=payload.dataset).one()
    exp = Experiment(name=payload.name, dataset_id=dataset.id, status="queued")
    exp.config = SimulationConfig(**payload.model_dump(exclude={"name"}))  # "name" belongs to Experiment
    db.add(exp)
    db.commit()
    db.refresh(exp)
    return exp


def launch(experiment_id):
    threading.Thread(target=_run, args=(experiment_id,), daemon=True).start()


def mark_interrupted_runs(db):
    """If the server was stopped mid-run, those experiments can never finish - mark them failed."""
    stale = db.query(Experiment).filter(Experiment.status.in_(["queued", "running"])).all()
    for exp in stale:
        exp.status = "failed"
        exp.error = "Interrupted: the server was restarted while this simulation was running."
    db.commit()


def _run(experiment_id):
    with _RUN_LOCK:
        db = SessionLocal()
        try:
            exp = db.get(Experiment, experiment_id)
            cfg = SimConfig.from_row(exp.config)
            exp.status = "running"
            db.commit()

            # 1. data  ->  2. partition among clients  ->  3. create virtual clients
            bundle = load_dataset(cfg.dataset, cfg.seed)
            rng = np.random.default_rng(cfg.seed)
            partitions = make_partitions(bundle.y_train, cfg.distribution, cfg.n_clients,
                                         cfg.non_iid_alpha, rng)
            clients = build_clients(bundle, partitions)
            exp.partition_summary = json.dumps({
                "classes": bundle.target_names,
                "clients": [{"client_id": c.client_id, "samples": c.n_samples,
                             "class_counts": c.class_counts()} for c in clients],
            })
            db.commit()

            # 4. federated training; this callback runs after EVERY round
            def on_round(m, client_logs):
                db.add(RoundMetric(experiment_id=exp.id, round=m["round"], accuracy=m["accuracy"],
                                   loss=m["loss"], precision=m["precision"], recall=m["recall"],
                                   f1=m["f1"], duration_sec=m["duration_sec"],
                                   participating_clients=m["participating_clients"],
                                   comm_bytes=m["comm_bytes"]))
                for c in client_logs:
                    db.add(ClientMetric(experiment_id=exp.id, round=m["round"], **c))
                exp.current_round = m["round"]
                exp.total_comm_bytes = (exp.total_comm_bytes or 0) + m["comm_bytes"]
                db.commit()

            history = run_federated(bundle, clients, cfg, on_round)
            last = history[-1]
            exp.final_accuracy, exp.final_loss, exp.final_f1 = last["accuracy"], last["loss"], last["f1"]
            exp.duration_sec = sum(h["duration_sec"] for h in history)

            # 5. centralized baseline for comparison
            if cfg.run_centralized:
                c = run_centralized(bundle, cfg)
                exp.central_accuracy, exp.central_loss = c["accuracy"], c["loss"]
                exp.central_f1, exp.central_duration_sec = c["f1"], c["duration_sec"]

            exp.status = "completed"
            exp.finished_at = datetime.now(timezone.utc)
            db.commit()
        except Exception as err:   # error handling: show the failure in the UI instead of hanging
            log.exception("Simulation %s failed", experiment_id)
            db.rollback()
            exp = db.get(Experiment, experiment_id)
            if exp:
                exp.status = "failed"
                exp.error = f"{type(err).__name__}: {err}"[:500]
                exp.finished_at = datetime.now(timezone.utc)
                db.commit()
        finally:
            db.close()
