"""
The centralized baseline ("what if all clinics handed over their records?").

Same data, same model, same test set - but all training data is pooled in one
place and a single model is trained. To be fair it gets the same number of
passes over the data as the federated run:   epochs = rounds * local_epochs
"""
import time

import torch

from app.simulation.training.model import MLP
from app.simulation.training.trainer import evaluate, local_train


def run_centralized(bundle, cfg):
    torch.manual_seed(cfg.seed)
    model = MLP(bundle.n_features, bundle.n_classes)
    start = time.perf_counter()
    local_train(model, bundle.X_train, bundle.y_train,
                epochs=cfg.rounds * cfg.local_epochs, batch_size=cfg.batch_size,
                lr=cfg.learning_rate, seed=cfg.seed)
    duration = time.perf_counter() - start
    metrics = evaluate(model, bundle.X_test, bundle.y_test, bundle.n_classes)
    metrics["duration_sec"] = duration
    return metrics
