@echo off
echo.
echo ╔═══════════════════════════════════════════════╗
echo ║                                               ║
echo ║   🚀 NEOBRUTAL MARKET - STARTING...          ║
echo ║                                               ║
echo ╚═══════════════════════════════════════════════╝
echo.

REM Kill process on port 3000
echo 🔍 Checking port 3000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000') do (
    echo 🔪 Killing process %%a...
    taskkill /PID %%a /F >nul 2>&1
)

echo.
echo ✨ Port cleared! Starting server...
echo.

REM Start server
node server.js

pause
