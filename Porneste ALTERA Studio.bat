@echo off
setlocal
cd /d "%~dp0ComfyUI_windows_portable"
if errorlevel 1 exit /b 1
.\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --enable-manager --listen 127.0.0.1 --port 8190 %*
if errorlevel 1 pause
