import numpy as np

from app.simulation.algorithms.fedavg import aggregation_weights, fedavg


def test_weights_match_project_document_example():
    w = aggregation_weights([100, 200, 300])          # 16.67%, 33.33%, 50%
    assert np.allclose(w, [1 / 6, 1 / 3, 1 / 2])
    assert abs(sum(w) - 1.0) < 1e-9


def test_fedavg_is_weighted_average():
    # Two "layers" per client. Client A has 1 sample, client B has 3 samples.
    a = ([np.array([0.0, 0.0], dtype=np.float32), np.array([1.0], dtype=np.float32)], 1)
    b = ([np.array([4.0, 8.0], dtype=np.float32), np.array([5.0], dtype=np.float32)], 3)
    out = fedavg([a, b])
    assert np.allclose(out[0], [3.0, 6.0])            # 0.25*0 + 0.75*4 , 0.25*0 + 0.75*8
    assert np.allclose(out[1], [4.0])                 # 0.25*1 + 0.75*5


def test_equal_clients_give_plain_mean():
    p = [np.array([2.0]), np.array([4.0])]
    out = fedavg([([p[0]], 10), ([p[1]], 10)])
    assert np.allclose(out[0], [3.0])
