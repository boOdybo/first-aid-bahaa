@echo off
setlocal
cd /d "%~dp0"
py -3 -V >nul 2>&1
if not errorlevel 1 (
  py -3 server.py %*
) else (
  python --version >nul 2>&1
  if errorlevel 1 (
    echo Install Python 3.8 or later and run this file again.
    pause
    exit /b 1
  )
  python server.py %*
)
if errorlevel 1 pause
