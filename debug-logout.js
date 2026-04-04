// Debug script to test logout functionality
console.log('=== LOGOUT DEBUG SCRIPT ===');

// Check if running in browser
if (typeof window === 'undefined') {
  console.log('❌ This script must run in a browser');
  process.exit(1);
}

// Check if api.js is loaded
console.log('1. Checking if api.js is loaded...');
console.log('   - logout function:', typeof logout);
console.log('   - getToken function:', typeof getToken);
console.log('   - removeToken function:', typeof removeToken);
console.log('   - window.handleLogout:', typeof window.handleLogout);

// Check current auth state
console.log('\n2. Checking current auth state...');
try {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('currentUser');
  console.log('   - Token exists:', !!token);
  console.log('   - User exists:', !!user);
  if (user) {
    console.log('   - User data:', JSON.parse(user));
  }
} catch (error) {
  console.log('   - Error checking auth:', error.message);
}

// Test logout function
console.log('\n3. Testing logout function...');
if (typeof logout === 'function') {
  console.log('   ✅ logout function is defined');
  
  // Try to call it
  logout().then(result => {
    console.log('   - Logout result:', result);
    console.log('   - Token after logout:', localStorage.getItem('token'));
    console.log('   - User after logout:', localStorage.getItem('currentUser'));
  }).catch(error => {
    console.log('   - Logout error:', error);
  });
} else {
  console.log('   ❌ logout function is NOT defined');
}

// Test window.handleLogout
console.log('\n4. Testing window.handleLogout...');
if (typeof window.handleLogout === 'function') {
  console.log('   ✅ window.handleLogout is defined');
} else {
  console.log('   ❌ window.handleLogout is NOT defined');
}

console.log('\n=== END DEBUG ===');
