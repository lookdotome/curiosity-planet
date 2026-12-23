@echo off
cd /d "%~dp0"
py apps\planet\tools\preview.py --open
if errorlevel 1 pause
