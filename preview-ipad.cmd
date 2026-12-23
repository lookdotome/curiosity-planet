@echo off
cd /d "%~dp0"
py apps\planet\tools\preview.py --lan --port 18777
if errorlevel 1 pause
