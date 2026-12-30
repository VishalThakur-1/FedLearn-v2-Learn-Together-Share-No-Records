"""
Module 3 + 9 - split the training data among clients.

IID      : shuffle everything and deal it out evenly -> every client sees roughly
           the same class mix.
Non-IID  : "label skew" using a Dirichlet distribution.  For each class we draw
           random proportions that say how that class is shared among clients.
           alpha controls the skew:  small alpha (0.1) = very uneven clients,
           large alpha (10) = almost IID.
"""
import numpy as np

MIN_CLIENT_SAMPLES = 5


def partition_iid(y, n_clients, rng):
    order = rng.permutation(len(y))
    return [np.sort(chunk) for chunk in np.array_split(order, n_clients)]


def partition_non_iid(y, n_clients, alpha, rng):
    parts = [[] for _ in range(n_clients)]
    for cls in np.unique(y):
        idx = np.where(y == cls)[0]
        rng.shuffle(idx)
        shares = rng.dirichlet(np.full(n_clients, alpha))       # e.g. [0.7, 0.1, 0.1, 0.05, 0.05]
        cuts = (np.cumsum(shares) * len(idx)).astype(int)[:-1]   # where to cut this class's indices
        for k, chunk in enumerate(np.split(idx, cuts)):
            parts[k].extend(chunk.tolist())

    # Safety net: a client with almost no data cannot train, so borrow from the biggest client.
    while min(len(p) for p in parts) < MIN_CLIENT_SAMPLES:
        biggest = max(range(n_clients), key=lambda k: len(parts[k]))
        smallest = min(range(n_clients), key=lambda k: len(parts[k]))
        parts[smallest].append(parts[biggest].pop())
    return [np.sort(np.array(p, dtype=np.int64)) for p in parts]


def make_partitions(y, distribution, n_clients, alpha, rng):
    if distribution == "iid":
        return partition_iid(y, n_clients, rng)
    return partition_non_iid(y, n_clients, alpha, rng)
