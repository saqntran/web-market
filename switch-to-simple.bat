@echo off
echo.
echo ╔═══════════════════════════════════════════════╗
echo ║   🔄 SWITCHING TO SIMPLE VERSION...          ║
echo ╚═══════════════════════════════════════════════╝
echo.

REM Backup old files
echo 📦 Backing up old files...
if exist server.js move server.js server-old.js
if exist api.js move api.js api-old.js
if exist package.json move package.json package-old.json

REM Use new files
echo ✨ Activating simple version...
copy server-simple.js server.js
copy api-simple.js api.js
copy package-simple.json package.json

REM Update HTML files
echo 🔧 Updating HTML files...
powershell -Command "(Get-Content index.html) -replace 'api.js', 'api.js' | Set-Content index.html"
powershell -Command "(Get-Content login.html) -replace 'api.js', 'api.js' | Set-Content login.html"
powershell -Command "(Get-Content register.html) -replace 'api.js', 'api.js' | Set-Content register.html"
powershell -Command "(Get-Content seller-dashboard.html) -replace 'api.js', 'api.js' | Set-Content seller-dashboard.html"
powershell -Command "(Get-Content cart.html) -replace 'api.js', 'api.js' | Set-Content cart.html"

REM Update logout calls
echo 🔄 Updating logout handlers...
powershell -Command "(Get-Content index.html) -replace 'window.handleLogout', 'window.doLogout' | Set-Content index.html"
powershell -Command "(Get-Content seller-dashboard.html) -replace 'window.handleLogout', 'window.doLogout' | Set-Content seller-dashboard.html"

echo.
echo ╔═══════════════════════════════════════════════╗
echo ║   ✅ SWITCHED TO SIMPLE VERSION!             ║
echo ║                                               ║
echo ║   Run: npm start                             ║
echo ╚═══════════════════════════════════════════════╝
echo.

pause
