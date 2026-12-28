@echo off
setlocal
cd /d "%~dp0"
echo Dinbox Guide - LG webOS
echo 1  Update once / Actualizeaza acum
echo 2  Automatic while open / Automat cat timp fereastra ramane deschisa
echo 3  Check only / Doar verificare
choice /c 123 /n /m "1, 2, 3? "
if errorlevel 4 exit /b 1
if errorlevel 3 (
  node updater.cjs --check
) else if errorlevel 2 (
  node updater.cjs --watch
) else if errorlevel 1 (
  node updater.cjs
)
pause
