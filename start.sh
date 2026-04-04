#!/bin/bash

echo ""
echo "╔═══════════════════════════════════════════════╗"
echo "║                                               ║"
echo "║   🚀 NEOBRUTAL MARKET - STARTING...          ║"
echo "║                                               ║"
echo "╚═══════════════════════════════════════════════╝"
echo ""

# Kill process on port 3000
echo "🔍 Checking port 3000..."
PID=$(lsof -ti:3000)
if [ ! -z "$PID" ]; then
    echo "🔪 Killing process $PID..."
    kill -9 $PID
    echo "✅ Process killed"
else
    echo "✅ Port is free"
fi

echo ""
echo "✨ Starting server..."
echo ""

# Start server
node server.js
