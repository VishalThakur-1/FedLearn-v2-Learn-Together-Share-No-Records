"""
Request validation.

FastAPI reads this class, checks every incoming field against the rules,
and automatically replies with an error (HTTP 422) if something is out of range.
So the simulation engine never sees a bad value such as "0 clinics".
"""
from typing import Literal

from pydantic import BaseModel, Field


class SimulationCreate(BaseModel):
    name: str = Field(min_length=1, max_length=60)
    dataset: Literal["diabetes_2", "diabetes_3"] = "diabetes_2"
    n_clients: int = Field(5, ge=2, le=10)             # how many clinics
    rounds: int = Field(10, ge=1, le=30)               # how many times they share
    local_epochs: int = Field(2, ge=1, le=5)           # practice passes per round
    batch_size: int = Field(16, ge=4, le=128)
    learning_rate: float = Field(0.05, gt=0, le=1)
    distribution: Literal["iid", "non_iid"] = "iid"
    non_iid_alpha: float = Field(0.5, ge=0.05, le=10)  # smaller = more different clinics
    seed: int = Field(42, ge=0, le=2_147_483_647)
    run_centralized: bool = True
