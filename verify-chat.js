// Quick verification script for chat feature
const http = require('http');

console.log('🔍 Verifying Chat Feature Setup...\n');

// Test 1: Server is running
function testServer() {
  return new Promise((resolve) => {
    http.get('http://localhost:3000/api/stats', (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          console.log('✅ Server is running');
          console.log('   Stats:', data);
          resolve(true);
        } else {
          console.log('❌ Server error:', res.statusCode);
          resolve(false);
        }
      });
    }).on('error', (err) => {
      console.log('❌ Server not running:', err.message);
      resolve(false);
    });
  });
}

// Test 2: Check database structure
function testDatabase() {
  const fs = require('fs');
  const db = JSON.parse(fs.readFileSync('./database.json', 'utf8'));
  
  const hasConversations = Array.isArray(db.conversations);
  const hasMessages = Array.isArray(db.messages);
  const hasUsers = db.users && db.users.length > 0;
  const hasProducts = db.products && db.products.length > 0;
  
  console.log('\n📊 Database Structure:');
  console.log(hasConversations ? '✅ conversations array exists' : '❌ conversations missing');
  console.log(hasMessages ? '✅ messages array exists' : '❌ messages missing');
  console.log(hasUsers ? `✅ ${db.users.length} users found` : '❌ no users');
  console.log(hasProducts ? `✅ ${db.products.length} products found` : '❌ no products');
  
  return hasConversations && hasMessages && hasUsers && hasProducts;
}

// Test 3: Check files exist
function testFiles() {
  const fs = require('fs');
  const files = [
    'server.js',
    'chat.html',
    'index.html',
    'api.js',
    'test-chat.html'
  ];
  
  console.log('\n📁 Required Files:');
  let allExist = true;
  files.forEach(file => {
    const exists = fs.existsSync(file);
    console.log(exists ? `✅ ${file}` : `❌ ${file} missing`);
    if (!exists) allExist = false;
  });
  
  return allExist;
}

// Run tests
(async function() {
  const serverOk = await testServer();
  const dbOk = testDatabase();
  const filesOk = testFiles();
  
  console.log('\n' + '='.repeat(50));
  if (serverOk && dbOk && filesOk) {
    console.log('✅ ALL CHECKS PASSED!');
    console.log('\n🎯 Ready to test Shopee-style chat:');
    console.log('   1. Open: http://localhost:3000');
    console.log('   2. Login as buyer (user@mail.com)');
    console.log('   3. Click "Chat Người Bán" on any product');
    console.log('   4. Check product card and auto-greeting');
    console.log('\n📖 See TEST_SHOPEE_CHAT.md for detailed guide');
  } else {
    console.log('❌ SOME CHECKS FAILED');
    console.log('   Please fix the issues above');
  }
  console.log('='.repeat(50) + '\n');
})();
