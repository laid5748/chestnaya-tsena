@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 goto python
start "" http://127.0.0.1:8765/
py -m http.server 8765 --bind 127.0.0.1
goto end
:python
where python >nul 2>nul
if errorlevel 1 goto missing
start "" http://127.0.0.1:8765/
python -m http.server 8765 --bind 127.0.0.1
goto end
:missing
echo Install Python and run this file again.
pause
:end
