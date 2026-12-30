"""
Module 6 - FedAvg (Federated Averaging).

    W_new = sum_k (n_k / n) * W_k

  W_k = the model parameters returned by client k
  n_k = how many training samples client k has
  n   = total samples over all participating clients

A client with more data gets a bigger vote.  This file uses only NumPy, so you
can read it (and unit-test it) without knowing anything about PyTorch.
"""
import numpy as np


def aggregation_weights(sample_counts):
    """[100, 200, 300] -> [0.1667, 0.3333, 0.5]"""
    total = float(sum(sample_counts))
    return [n / total for n in sample_counts]


def fedavg(results):
    """
    results: list of (parameters, n_samples), one entry per client.
             `parameters` is a list of NumPy arrays (one array per layer tensor).
    returns: the new global parameters (same structure, weighted average).
    """
    weights = aggregation_weights([n for _, n in results])
    n_tensors = len(results[0][0])
    averaged = []
    for t in range(n_tensors):                       # for every weight/bias tensor...
        layer = np.zeros_like(results[0][0][t])
        for (params, _), w in zip(results, weights):  # ...add each client's share
            layer += params[t] * w
        averaged.append(layer)
    return averaged
