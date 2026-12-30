"""
SimConfig: the settings of one simulation, as a plain Python object.

The database row, the API model and the engine all describe the same settings.
The engine uses this small dataclass so it does not depend on the database
or on the web framework at all.
"""
from dataclasses import dataclass


@dataclass
class SimConfig:
    dataset: str
    n_clients: int
    rounds: int
    local_epochs: int
    batch_size: int
    learning_rate: float
    distribution: str
    non_iid_alpha: float
    seed: int
    run_centralized: bool = True

    @classmethod
    def from_row(cls, row):
        """Build a SimConfig from a database SimulationConfig row."""
        names = cls.__dataclass_fields__.keys()
        return cls(**{n: getattr(row, n) for n in names})
