"""
Dataset loading and preprocessing.

We use the DIABETES dataset that ships inside scikit-learn (no download needed).
It has 442 real patients. For each patient there are 10 measurements (age, BMI,
blood pressure, six blood-test values) and one number: how much the disease had
progressed one year later.

To turn that number into a classification problem we label every patient by
how high their progression is compared with the other patients:
    2 levels : lower half  /  higher half
    3 levels : lowest third / middle third / highest third
"""
from dataclasses import dataclass

import numpy as np
from sklearn.datasets import load_diabetes
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

FEATURE_MEANING = {
    "age": "Age of the patient",
    "sex": "Sex of the patient",
    "bmi": "Body mass index (weight relative to height)",
    "bp": "Average blood pressure",
    "s1": "Total cholesterol in the blood",
    "s2": "LDL cholesterol (the 'bad' one)",
    "s3": "HDL cholesterol (the 'good' one)",
    "s4": "Total cholesterol divided by HDL",
    "s5": "Triglycerides level (a blood fat, log scale)",
    "s6": "Blood sugar level",
}

DATASET_CATALOG = {
    "diabetes_2": {
        "name": "Diabetes risk: 2 levels",
        "n_classes": 2,
        "class_names": ["Lower progression", "Higher progression"],
        "task_type": "Two groups (easier)",
        "description": "442 patients with diabetes. The model predicts whether a patient's disease "
                       "progressed MORE or LESS than the typical patient one year later.",
    },
    "diabetes_3": {
        "name": "Diabetes risk: 3 levels",
        "n_classes": 3,
        "class_names": ["Low", "Medium", "High"],
        "task_type": "Three groups (harder)",
        "description": "The same 442 patients, but the model predicts a risk level: Low, Medium or High "
                       "progression. Three groups make the problem harder.",
    },
}


@dataclass
class DataBundle:
    X_train: np.ndarray
    y_train: np.ndarray
    X_test: np.ndarray
    y_test: np.ndarray
    n_features: int
    n_classes: int
    target_names: list


def _load_raw(key):
    """Return (features, labels, feature_names) for a catalog key."""
    n_classes = DATASET_CATALOG[key]["n_classes"]
    raw = load_diabetes()
    cuts = np.quantile(raw.target, [i / n_classes for i in range(1, n_classes)])
    labels = np.digitize(raw.target, cuts).astype(np.int64)   # 0 .. n_classes-1
    return raw.data.astype(np.float32), labels, list(raw.feature_names)


def load_dataset(key, seed, test_size=0.2):
    X, y, _ = _load_raw(key)

    # One common test set that is never given to any clinic.
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=test_size, stratify=y, random_state=seed)

    # Fit the scaler on TRAIN data only, otherwise test information leaks into training.
    scaler = StandardScaler().fit(X_tr)
    return DataBundle(
        X_train=scaler.transform(X_tr).astype(np.float32),
        y_train=y_tr,
        X_test=scaler.transform(X_te).astype(np.float32),
        y_test=y_te,
        n_features=X.shape[1],
        n_classes=DATASET_CATALOG[key]["n_classes"],
        target_names=list(DATASET_CATALOG[key]["class_names"]),
    )


def describe_dataset(key):
    """Facts shown on the New simulation page (and stored in the datasets table)."""
    X, y, names = _load_raw(key)
    meta = DATASET_CATALOG[key]
    return {
        "key": key,
        "name": meta["name"],
        "task_type": meta["task_type"],
        "description": meta["description"],
        "n_samples": int(X.shape[0]),
        "n_features": int(X.shape[1]),
        "n_classes": meta["n_classes"],
        "features": [{"name": n, "meaning": FEATURE_MEANING[n]} for n in names],
        "target_names": list(meta["class_names"]),
        "class_counts": np.bincount(y).tolist(),
    }
