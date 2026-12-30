import numpy as np

from app.simulation.training.data import DATASET_CATALOG, describe_dataset, load_dataset


def test_both_datasets_load_with_balanced_classes():
    for key, meta in DATASET_CATALOG.items():
        b = load_dataset(key, seed=1)
        assert b.n_features == 10
        assert b.n_classes == meta["n_classes"]
        assert len(b.X_train) + len(b.X_test) == 442
        counts = np.bincount(b.y_train)
        assert counts.max() - counts.min() <= 3          # classes are (almost) equally common


def test_scaler_uses_train_statistics_only():
    b = load_dataset("diabetes_2", seed=1)
    assert abs(b.X_train.mean()) < 1e-3                   # train data is centred exactly


def test_describe_dataset_lists_features():
    info = describe_dataset("diabetes_3")
    assert [f["name"] for f in info["features"]][:3] == ["age", "sex", "bmi"]
    assert sum(info["class_counts"]) == 442
