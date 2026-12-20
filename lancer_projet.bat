@echo off
REM EasyBloc Galaxia — Lanceur Windows
cd /d "%~dp0"
start "" pythonw app.py
if errorlevel 1 (
    echo Erreur : Python n'est pas installe ou n'est pas dans le PATH.
    echo Téléchargez Python depuis https://www.python.org/
    pause
)
