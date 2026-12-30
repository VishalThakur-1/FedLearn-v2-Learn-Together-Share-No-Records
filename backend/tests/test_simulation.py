"""End-to-end check of the engine (needs PyTorch)."""
import numpy as np
import pytest

pytest.importorskip("torch")

from app.simulation.clients.partition import make_partitions  # noqa: E402
from app.simulation.config import SimConfig  # noqa: E402
from app.simulation.server.server import build_clients, run_federated  # noqa: E402
from app.simulation.training.data import load_dataset  # noqa: E402


def _cfg(**kw):
    base = dict(dataset="diabetes_2", n_clients=4, rounds=8, local_epochs=2, batch_size=16,
                learning_rate=0.05, distribution="iid", non_iid_alpha=0.5, seed=7)
    base.update(kw)
    return SimConfig(**base)


def _run(cfg):
    bundle = load_dataset(cfg.dataset, cfg.seed)
    parts = make_partitions(bundle.y_train, cfg.distribution, cfg.n_clients, cfg.non_iid_alpha,
                            np.random.default_rng(cfg.seed))
    return run_federated(bundle, build_clients(bundle, parts), cfg)


def test_federated_learning_beats_guessing():
    history = _run(_cfg())
    assert len(history) == 8
    assert history[-1]["accuracy"] > 0.6                 # random guessing would give about 0.5
    assert history[-1]["loss"] < history[0]["loss"]


def test_same_seed_gives_same_result():
    assert _run(_cfg())[-1]["accuracy"] == _run(_cfg())[-1]["accuracy"]
