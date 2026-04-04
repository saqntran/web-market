// Quick test to check if server can start
const express = require('express');

const app = express();
const PORT = 3000;

app.get('/', (req, res) => {
  res.send('Server is working!');
});

const server = app.listen(PORT, () => {
  console.log(`✅ Test server running on http://localhost:${PORT}`);
  console.log('Press Ctrl+C to stop');
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use!`);
    console.error('Run: npm run kill-port');
    process.exit(1);
  } else {
    console.error('Server error:', error);
    process.exit(1);
  }
});

process.on('SIGINT', () => {
  console.log('\n🛑 Stopping server...');
  server.close(() => {
    console.log('✅ Server stopped');
    process.exit(0);
  });
});
