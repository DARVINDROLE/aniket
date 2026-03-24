// Production startup script - runs both Next.js and Socket.io server
const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting Tipash Luxuries with Socket.io support...');

// Start the Socket.io server
const socketServer = spawn('node', ['server/index.js'], {
  cwd: process.cwd(),
  stdio: 'inherit',
  detached: false
});

socketServer.on('error', (err) => {
  console.error('❌ Socket server error:', err);
});

socketServer.on('exit', (code) => {
  console.log(`Socket server exited with code ${code}`);
});

// Start Next.js production server
const nextServer = spawn('npm', ['run', 'start'], {
  cwd: process.cwd(),
  stdio: 'inherit',
  detached: false
});

nextServer.on('error', (err) => {
  console.error('❌ Next.js server error:', err);
});

nextServer.on('exit', (code) => {
  console.log(`Next.js server exited with code ${code}`);
  // Kill socket server when Next.js stops
  socketServer.kill();
  process.exit(code);
});

console.log('✅ Both servers starting...');
