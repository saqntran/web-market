#!/bin/bash

echo ""
echo "╔═══════════════════════════════════════════════╗"
echo "║   🔄 SWITCHING TO SIMPLE VERSION...          ║"
echo "╚═══════════════════════════════════════════════╝"
echo ""

# Backup old files
echo "📦 Backing up old files..."
[ -f server.js ] && mv server.js server-old.js
[ -f api.js ] && mv api.js api-old.js
[ -f package.json ] && mv package.json package-old.json

# Use new files
echo "✨ Activating simple version..."
cp server-simple.js server.js
cp api-simple.js api.js
cp package-simple.json package.json

# Update HTML files - replace handleLogout with doLogout
echo "🔧 Updating HTML files..."
sed -i 's/window\.handleLogout/window.doLogout/g' index.html
sed -i 's/window\.handleLogout/window.doLogout/g' seller-dashboard.html

echo ""
echo "╔═══════════════════════════════════════════════╗"
echo "║   ✅ SWITCHED TO SIMPLE VERSION!             ║"
echo "║                                               ║"
echo "║   Run: npm start                             ║"
echo "╚═══════════════════════════════════════════════╝"
echo ""
