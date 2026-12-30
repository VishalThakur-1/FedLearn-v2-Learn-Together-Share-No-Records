"""
The five database tables (same design as the project document).

  Dataset (1) ---- (many) Experiment (1) ---- (1)    SimulationConfig
                               |
                               +---- (many) RoundMetric    one row per communication round
                               +---- (many) ClientMetric   one row per client per round

Each class below = one table.  Each Column = one field.
"""
from datetime import datetime, timezone

from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database.session import Base


def utcnow():
    return datetime.now(timezone.utc)


class Dataset(Base):
    __tablename__ = "datasets"

    id = Column(Integer, primary_key=True)
    key = Column(String(40), unique=True, nullable=False)   # e.g. "breast_cancer"
    name = Column(String(100), nullable=False)
    task_type = Column(String(40), nullable=False)          # e.g. "binary classification"
    n_samples = Column(Integer, nullable=False)
    n_features = Column(Integer, nullable=False)
    n_classes = Column(Integer, nullable=False)
    description = Column(Text, default="")

    experiments = relationship("Experiment", back_populates="dataset")


class Experiment(Base):
    __tablename__ = "experiments"

    id = Column(Integer, primary_key=True)
    name = Column(String(80), nullable=False)
    status = Column(String(20), default="queued", nullable=False)  # queued|running|completed|failed
    error = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utcnow)
    finished_at = Column(DateTime, nullable=True)
    dataset_id = Column(Integer, ForeignKey("datasets.id"), nullable=False)

    current_round = Column(Integer, default=0)
    partition_summary = Column(Text, nullable=True)   # JSON: samples + class counts per client

    # Final federated results (filled when the run finishes)
    final_accuracy = Column(Float, nullable=True)
    final_loss = Column(Float, nullable=True)
    final_f1 = Column(Float, nullable=True)
    duration_sec = Column(Float, nullable=True)       # total time spent in federated rounds
    total_comm_bytes = Column(Integer, default=0)

    # Centralized baseline results (Module 8)
    central_accuracy = Column(Float, nullable=True)
    central_loss = Column(Float, nullable=True)
    central_f1 = Column(Float, nullable=True)
    central_duration_sec = Column(Float, nullable=True)

    dataset = relationship("Dataset", back_populates="experiments")
    # cascade="all, delete-orphan": deleting an experiment deletes its children too
    config = relationship("SimulationConfig", back_populates="experiment", uselist=False,
                          cascade="all, delete-orphan")
    rounds = relationship("RoundMetric", back_populates="experiment", cascade="all, delete-orphan",
                          order_by="RoundMetric.round")
    clients = relationship("ClientMetric", back_populates="experiment", cascade="all, delete-orphan",
                           order_by="ClientMetric.round, ClientMetric.client_id")


class SimulationConfig(Base):
    __tablename__ = "simulation_configs"

    id = Column(Integer, primary_key=True)
    experiment_id = Column(Integer, ForeignKey("experiments.id", ondelete="CASCADE"),
                           unique=True, nullable=False)   # unique => exactly one config per experiment
    dataset = Column(String(40), nullable=False)
    n_clients = Column(Integer, nullable=False)
    rounds = Column(Integer, nullable=False)
    local_epochs = Column(Integer, nullable=False)
    batch_size = Column(Integer, nullable=False)
    learning_rate = Column(Float, nullable=False)
    distribution = Column(String(10), nullable=False)    # iid | non_iid
    non_iid_alpha = Column(Float, nullable=False)
    seed = Column(Integer, nullable=False)                # saved for reproducibility
    run_centralized = Column(Boolean, default=True)

    experiment = relationship("Experiment", back_populates="config")


class RoundMetric(Base):
    __tablename__ = "round_metrics"

    id = Column(Integer, primary_key=True)
    experiment_id = Column(Integer, ForeignKey("experiments.id", ondelete="CASCADE"), nullable=False)
    round = Column(Integer, nullable=False)
    accuracy = Column(Float)
    loss = Column(Float)
    precision = Column(Float)
    recall = Column(Float)
    f1 = Column(Float)
    duration_sec = Column(Float)
    participating_clients = Column(Integer)
    comm_bytes = Column(Integer)

    experiment = relationship("Experiment", back_populates="rounds")


class ClientMetric(Base):
    __tablename__ = "client_metrics"

    id = Column(Integer, primary_key=True)
    experiment_id = Column(Integer, ForeignKey("experiments.id", ondelete="CASCADE"), nullable=False)
    round = Column(Integer, nullable=False)
    client_id = Column(Integer, nullable=False)
    samples = Column(Integer, nullable=False)
    local_loss = Column(Float)

    experiment = relationship("Experiment", back_populates="clients")
