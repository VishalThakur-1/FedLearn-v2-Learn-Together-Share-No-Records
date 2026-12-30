# FedLearn v2 Learning Guide

## The idea in plain words
Several clinics each have their own patients. They are not allowed to share records, but they all want a good
model that predicts how much a diabetes patient's condition will progress.

1. Each clinic trains its own small model on **its own patients**.
2. Each clinic sends **only the model's numbers** (not any patient) to a server.
3. The server **averages** the models. A clinic with more patients gets a bigger vote (FedAvg).
4. The averaged model goes back to the clinics. Repeat. Each repeat is a **round**.

In this project the "clinics" are Python objects, and the patients are a public dataset cut into piles.

## Tiny example (teachers and marks)
| Teacher | Students | Slope found | Intercept found |
|---|---|---|---|
| A | 100 | 2.0 | 10 |
| B | 200 | 3.0 | 6 |
| C | 300 | 4.0 | 2 |

Weighted slope = 0.167x2 + 0.333x3 + 0.5x4 = 3.33. Weighted intercept = 0.167x10 + 0.333x6 + 0.5x2 = 4.67.
The principal never saw a single student record. Our app does the same with a model that has about 200 numbers.

## Reading order (each file builds on the one before)
| # | File | What to notice |
|---|---|---|
| 1 | `simulation/algorithms/fedavg.py` | the FedAvg formula in about 20 lines |
| 2 | `simulation/clients/partition.py` | how patients are shared out (IID vs Non-IID) |
| 3 | `simulation/training/data.py` | how the diabetes numbers become risk groups |
| 4 | `simulation/training/model.py` | the neural network; parameters in and out |
| 5 | `simulation/training/trainer.py` | local training loop and evaluation |
| 6 | `simulation/clients/client.py` | what one clinic does in a round |
| 7 | `simulation/server/server.py` | the round loop |
| 8 | `models/tables.py` | the database tables |
| 9 | `services/simulation_service.py` | background thread and saving each round |
| 10 | `frontend/src/components/Field.jsx` | the reusable "input + explanation" box |
| 11 | `frontend/src/pages/SimulationDetail.jsx` | the live results page |

## One round in code (server.py)
```
for each round:
    for each clinic:  params, n, loss = clinic.fit(global_params, ...)   # train on own patients
    global_params = fedavg(results)                                       # average the models
    metrics = evaluate(global_model, test patients)                       # score it
    save metrics                                                          # database
```

## How labels are made (data.py)
The dataset has a number per patient: how much the disease progressed after one year. We sort patients by that
number and cut them into equal groups: lower half / higher half (2 levels), or thirds (3 levels). The model's job is
to guess the group from 10 measurements (age, BMI, blood pressure, 6 blood tests).

## Key words
- **Clinic / client**: a holder of private patients. **Server**: the averager. **Round**: one cycle.
- **IID**: clinics have similar patient mixes. **Non-IID**: very different mixes (harder).
- **Accuracy**: share of test patients put in the right group. Random guessing gives 50% (2 groups) or 33% (3 groups).
- **Loss**: how wrong the predictions are (lower is better).
- **Seed**: makes the randomness repeatable.

## Honest notes to say in your viva
- All clinics run on one computer, one after another: it is a simulation of a distributed system.
- The data is public and small; accuracy numbers are for learning, not for medical use.
- Keeping records local is not a full privacy guarantee. Model numbers can still leak a little; techniques like
  differential privacy address that (future work).
- The Flower framework is not used. The clinic code and the round loop follow its design (client `fit`, server
  strategy) and are written by hand so every line can be explained.

## Likely questions
1. **What is federated learning?** Training one shared model while data stays with its owners; only model updates move.
2. **Is it real?** Yes: real training on separate piles, real averaging, scored on held-out test patients.
3. **FedAvg formula?** New weights = sum over clinics of (patients in clinic / total patients) x clinic's weights.
4. **Why is Non-IID harder?** Each clinic's model is pulled toward its own kind of patient, so the averaged model is pulled in different directions.
5. **Is it better than pooling?** Not guaranteed. Often close, sometimes a bit lower. Its benefit is that no record is copied.
6. **Is it fully private?** No; it reduces exposure but is not a guarantee.
7. **What is new here?** A simple interactive tool to run and compare federated learning experiments, not a new algorithm.

## Exercises
1. Run Easy demo, then Hard mode. Compare the two accuracy curves.
2. Change the seed from 42 to 7 and see how much the result moves.
3. In `partition.py`, print how many patients of each group every clinic gets for alpha 0.1 and alpha 2.
4. In `NewSimulation.jsx`, add a new quick-pick number to the "Rounds" box.
