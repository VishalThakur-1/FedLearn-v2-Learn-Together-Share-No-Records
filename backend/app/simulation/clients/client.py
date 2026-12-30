"""
A virtual client = one clinic.

A client OWNS a private slice of the patient data. The only things that ever leave
the client are the model's numbers (parameters) and its training loss - never X or y.
"""
import numpy as np

from app.simulation.training.model import MLP, get_parameters, set_parameters
from app.simulation.training.trainer import local_train


class VirtualClient:
    def __init__(self, client_id, X, y, n_features, n_classes):
        self.client_id = client_id
        self.X, self.y = X, y                      # private local data
        self.n_features, self.n_classes = n_features, n_classes

    @property
    def n_samples(self):
        return len(self.y)

    def class_counts(self):
        return np.bincount(self.y, minlength=self.n_classes).tolist()

    def fit(self, global_params, cfg, seed):
        """Receive global model -> train locally -> return (new params, n_samples, local loss)."""
        model = MLP(self.n_features, self.n_classes)
        set_parameters(model, global_params)
        loss = local_train(model, self.X, self.y, epochs=cfg.local_epochs,
                           batch_size=cfg.batch_size, lr=cfg.learning_rate, seed=seed)
        return get_parameters(model), self.n_samples, loss
