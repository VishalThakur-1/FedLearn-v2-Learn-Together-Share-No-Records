"""API smoke tests (need FastAPI + PyTorch installed)."""
import pytest

pytest.importorskip("fastapi")
pytest.importorskip("httpx")
pytest.importorskip("torch")

from fastapi.testclient import TestClient  # noqa: E402

from app.main import app  # noqa: E402


def test_datasets_and_validation():
    with TestClient(app) as client:
        keys = [d["key"] for d in client.get("/api/datasets").json()]
        assert "diabetes_2" in keys
        bad = client.post("/api/simulations", json={"name": "x", "n_clients": 0})
        assert bad.status_code == 422                     # validation rejects 0 clinics
        assert client.get("/api/experiments/9999").status_code == 404
