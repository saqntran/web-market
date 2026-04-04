console.log('Starting test...');
console.log('require.main:', require.main);
console.log('module:', module);
console.log('require.main === module:', require.main === module);

if (require.main === module) {
  console.log('✅ This file is being run directly');
} else {
  console.log('❌ This file is being required by another module');
}
