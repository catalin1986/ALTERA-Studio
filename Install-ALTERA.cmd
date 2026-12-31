@echo off
setlocal
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0installer\setup.ps1" %*
set "result=%errorlevel%"
if not "%result%"=="0" echo Instalare incompleta. Verifica mesajul de mai sus si reia instalarea.
if "%~1"=="" pause
exit /b %result%
