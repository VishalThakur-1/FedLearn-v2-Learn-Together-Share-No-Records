# FedLearn v2: Learn Together, Share No Records

A web app that demonstrates **federated learning** on a public diabetes dataset. Several virtual clinics keep their patient data private. Each trains a small model locally and sends only the model's numbers to a server, which averages them. You can watch the model improve round by round and compare it with training on all the records pooled together.

> The dataset (442 patients) is public and ships with scikit-learn. The clinics are simulated on one computer, but the training is real.

## Features

- Guided simulation setup with a one-click **Easy demo**
- Live progress bar, clinics-and-server diagram and accuracy curve
- Plain-English summary of each result
- Comparison of clinics with similar and different patients
- Federated vs. pooled (centralized) training

## Tech stack

| Layer | Tools |
|---|---|
| Backend | Python, FastAPI, PyTorch, SQLite |
| Frontend | React, Vite, Tailwind CSS, Recharts |

## Project structure

```
FedLearn/
  START_BACKEND.bat     start the backend (Windows)
  START_FRONTEND.bat    start the website (Windows)
  backend/              API and federated learning engine
  frontend/             React website
  database/             SQLite file, created on first run
  docs/                 learning guide and architecture notes
```

## Requirements

- Python 3.10 to 3.13 (on Windows, tick **Add python.exe to PATH**)
- Node.js (LTS)
- Windows only: [Microsoft Visual C++ Redistributable](https://aka.ms/vs/17/release/vc_redist.x64.exe), needed by PyTorch

## Getting started

### Windows quick start

1. Double-click `START_BACKEND.bat` and wait for `Application startup complete`.
2. Double-click `START_FRONTEND.bat` and wait for the local address to appear.
3. Keep both windows open and visit http://localhost:5173.

### Manual setup

**Terminal 1: backend**

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

API docs: http://localhost:8000/docs

**Terminal 2: frontend**

```bash
cd frontend
npm install
npm run dev
```

Website: http://localhost:5173

## Usage

1. Open **New simulation**, click **Easy demo**, then **Start simulation**.
2. Watch the training progress and accuracy curve.
3. Read the **In plain English** summary.
4. Click **Run similar and different clinics together** and check the Compare page.

## Tests

With the virtual environment active, inside `backend`:

```bash
python -m pytest
```

## Troubleshooting

| Problem | Fix |
|---|---|
| `python` or `node` is not recognized | Reopen the terminal after installing |
| PowerShell blocks scripts | Use Command Prompt or the `.bat` files |
| `shm.dll` error | Install the Visual C++ Redistributable and reopen the terminal |
| "Cannot reach the backend" | Start the backend again |
| Port already in use | Close the other program using it |
| Want a fresh start | Stop the backend and delete `database/fedlearn_v2.db` |

## Author

Vishal Thakur  

## Dashboard

![LoanGuard dashboard](Img/dashboard.png)