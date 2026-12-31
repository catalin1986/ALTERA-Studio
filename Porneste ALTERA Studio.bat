@echo off
setlocal
cd /d "%~dp0ComfyUI_windows_portable"
if errorlevel 1 exit /b 1
set "PATH=%~dp0.altera-tools;%PATH%"
if exist "%~dp0.altera-tools\tracking-enabled" if not defined ALTERA_TRACKING_PYTHON set "ALTERA_TRACKING_PYTHON=%CD%\python_embeded\python.exe"
set "manager="
if exist "python_embeded\Lib\site-packages\comfyui_manager" set "manager=--enable-manager"
.\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build %manager% --listen 127.0.0.1 --port 8190 %*
if errorlevel 1 pause
