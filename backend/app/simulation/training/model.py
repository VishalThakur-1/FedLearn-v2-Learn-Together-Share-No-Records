"""
The small neural network trained by every clinic, plus two helper functions that
convert between a PyTorch model and a plain list of NumPy arrays.

Why NumPy arrays?  The server's FedAvg only needs numbers, not PyTorch objects.
Sending "a list of arrays" is exactly what real federated systems send.
"""
from collections import OrderedDict

import torch
import torch.nn as nn

HIDDEN_UNITS = 16   # size of the hidden layer (kept fixed to keep the project simple)


class MLP(nn.Module):
    """Input -> hidden layer (ReLU) -> one score per class."""

    def __init__(self, n_features, n_classes, hidden_units=HIDDEN_UNITS):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(n_features, hidden_units),
            nn.ReLU(),
            nn.Linear(hidden_units, n_classes),
        )

    def forward(self, x):
        return self.net(x)


def get_parameters(model):
    """Model -> list of NumPy arrays (what a clinic sends to the server)."""
    return [t.detach().cpu().numpy().copy() for t in model.state_dict().values()]


def set_parameters(model, params):
    """List of NumPy arrays -> load into model (what a clinic does with the global model)."""
    state = OrderedDict((k, torch.tensor(v)) for k, v in zip(model.state_dict().keys(), params))
    model.load_state_dict(state, strict=True)


def count_parameters(model):
    return sum(p.numel() for p in model.parameters())
