@echo off
title FedLearn backend
cd /d "%~dp0backend"
python --version >nul 2>nul
if errorlevel 1 (
  echo Python was not found. Install Python 3.12 from python.org and tick "Add python.exe to PATH", then reopen this file.
  pause
  exit /b 1
)
if not exist .venv\Scripts\python.exe python -m venv .venv
call .venv\Scripts\activate.bat
python -m pip install -r requirements.txt
echo.
echo ==== Backend is starting at http://localhost:8000  (keep this window open) ====
python -m uvicorn app.main:app --reload
pause
