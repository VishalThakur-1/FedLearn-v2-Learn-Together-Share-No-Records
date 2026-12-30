# Architecture (v2)

```
Browser (React)  --/api-->  FastAPI routes  -->  services  -->  simulation engine (PyTorch + NumPy)
                                                     |
                                                     v
                                                SQLite (SQLAlchemy)
```

| Layer | Folder | Job |
|---|---|---|
| Frontend | `frontend/src` | pages, charts, forms. Talks to the API only through `services/api.js` |
| API | `backend/app/api` | receives HTTP requests, returns JSON |
| Schemas | `backend/app/schemas` | validates incoming settings (allowed ranges) |
| Services | `backend/app/services` | glue: saves to the database, starts the background simulation |
| Simulation | `backend/app/simulation` | the federated learning itself (no web, no database) |
| Database | `backend/app/database`, `models` | connection + the five tables |

## Simulation package
```
simulation/
  config.py             SimConfig: the settings as a plain object
  clients/partition.py  splits patients among clinics (IID / Non-IID)
  clients/client.py     VirtualClient.fit(): one clinic's local training
  algorithms/fedavg.py  the averaging formula (about 20 lines)
  training/data.py      loads the diabetes data, makes labels, splits, scales
  training/model.py     the small neural network + parameter helpers
  training/trainer.py   local_train() and evaluate()
  training/centralized.py  the "pooled records" reference model
  server/server.py      run_federated(): the round loop
```

## API
| Endpoint | Purpose |
|---|---|
| GET  /api/dashboard | numbers for the Home page |
| GET  /api/datasets | datasets and their columns |
| POST /api/simulations | validate, save and start a simulation (returns at once) |
| GET  /api/simulations/{id} | status, progress, settings, how patients were split |
| GET  /api/simulations/{id}/metrics | per-round and per-clinic numbers |
| GET  /api/experiments | all saved runs |
| GET  /api/experiments/{id} | one run with all numbers |
| DELETE /api/experiments/{id} | delete a run |
| GET  /api/experiments/{id}/export | download a CSV |

## Database
```
datasets 1---* experiments 1---1 simulation_configs
                    |
                    +---* round_metrics   (one row per round)
                    +---* client_metrics  (one row per clinic per round)
```

## Life of one simulation
1. `POST /api/simulations` -> Pydantic validates -> a database record is saved (status `queued`).
2. A background thread starts; the HTTP call returns immediately.
3. The thread loads data, splits it among clinics, and runs the rounds.
4. After every round the numbers are saved, so the browser (which asks every 1.5 s) can draw them live.
5. At the end the status becomes `completed` (or `failed` with a readable message).
