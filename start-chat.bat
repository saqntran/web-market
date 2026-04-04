@echo off
echo.
echo ╔═══════════════════════════════════════════════╗
echo ║   Starting Chat Server...                    ║
echo ╚═══════════════════════════════════════════════╝
echo.
echo Killing old processes...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 1 /nobreak >nul
echo.
echo Starting new server...
node server-chat.js
