@echo off
setlocal
chcp 65001 >nul
set "NODE_OPTIONS="
set "NODE_PATH="
"%~dp0runtime\node.exe" "%~dp0server.mjs"
if errorlevel 1 (
  echo Khong the mo Quiz Studio. Xem thong bao phia tren.
  pause
  exit /b 1
)
exit /b 0
