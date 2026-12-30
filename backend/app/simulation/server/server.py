"""
The federated learning server / simulation engine.

One communication round =
   1. send the global model to every clinic
   2. each clinic trains it on its own patients (client.fit)
   3. the server averages the returned models (FedAvg)
   4. the server tests the new global model on the common test set
   5. report the numbers through `on_round` (the service saves them to the database)
"""
import time

import torch

from app.simulation.algorithms.fedavg import fedavg
from app.simulation.clients.client import VirtualClient
from app.simulation.training.model import MLP, count_parameters, get_parameters, set_parameters
from app.simulation.training.trainer import evaluate

BYTES_PER_PARAM = 4   # each number is a 32-bit float = 4 bytes


def build_clients(bundle, partitions):
    return [
        VirtualClient(i + 1, bundle.X_train[idx], bundle.y_train[idx], bundle.n_features, bundle.n_classes)
        for i, idx in enumerate(partitions)
    ]


def run_federated(bundle, clients, cfg, on_round=None):
    """Run all rounds. Returns the list of per-round metric dicts."""
    torch.manual_seed(cfg.seed)                                   # reproducible starting model
    global_model = MLP(bundle.n_features, bundle.n_classes)
    global_params = get_parameters(global_model)
    bytes_one_way = count_parameters(global_model) * BYTES_PER_PARAM

    history = []
    for rnd in range(1, cfg.rounds + 1):
        started = time.perf_counter()
        results, client_logs = [], []
        for c in clients:                                          # steps 1-2
            params, n, loss = c.fit(global_params, cfg, seed=cfg.seed + rnd * 1000 + c.client_id)
            results.append((params, n))
            client_logs.append({"client_id": c.client_id, "samples": n, "local_loss": loss})

        global_params = fedavg(results)                            # step 3
        set_parameters(global_model, global_params)
        metrics = evaluate(global_model, bundle.X_test, bundle.y_test, bundle.n_classes)   # step 4

        metrics.update({
            "round": rnd,
            "duration_sec": time.perf_counter() - started,
            "participating_clients": len(clients),
            "comm_bytes": bytes_one_way * 2 * len(clients),        # download + upload per clinic
        })
        history.append(metrics)
        if on_round:                                               # step 5
            on_round(metrics, client_logs)
    return history
