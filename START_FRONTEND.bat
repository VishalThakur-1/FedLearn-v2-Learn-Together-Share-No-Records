@echo off
title FedLearn frontend
cd /d "%~dp0frontend"
node --version >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install the LTS version from nodejs.org, then close and reopen this file.
  pause
  exit /b 1
)
if not exist node_modules call npm.cmd install
echo.
echo ==== Open http://localhost:5173 in your browser (keep this window open) ====
call npm.cmd run dev
pause
