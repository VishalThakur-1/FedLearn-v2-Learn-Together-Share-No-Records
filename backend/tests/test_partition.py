import numpy as np

from app.simulation.clients.partition import make_partitions


def _y():
    return np.array([0] * 300 + [1] * 200)


def test_iid_covers_every_sample_exactly_once():
    parts = make_partitions(_y(), "iid", 5, 0.5, np.random.default_rng(0))
    all_idx = np.concatenate(parts)
    assert sorted(all_idx.tolist()) == list(range(500))
    assert all(abs(len(p) - 100) <= 1 for p in parts)


def test_non_iid_covers_every_sample_exactly_once():
    parts = make_partitions(_y(), "non_iid", 5, 0.3, np.random.default_rng(1))
    assert sorted(np.concatenate(parts).tolist()) == list(range(500))
    assert min(len(p) for p in parts) >= 5


def test_small_alpha_is_more_skewed_than_iid():
    y = _y()

    def skew(parts):  # spread of "fraction of class 1" across clients
        return np.std([y[p].mean() for p in parts])

    iid = skew(make_partitions(y, "iid", 5, 0.5, np.random.default_rng(2)))
    skewed = skew(make_partitions(y, "non_iid", 5, 0.1, np.random.default_rng(2)))
    assert skewed > iid
