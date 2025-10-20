#!/usr/bin/env node

const ip = require('ip');
const qrcode = require('qrcode-terminal');
const os = require('os');

const PORT = process.env.PORT || 3000;

function getLocalIP() {
  const interfaces = os.networkInterfaces();

  for (const name of Object.keys(interfaces)) {
    for (const interface of interfaces[name]) {
      // Skip internal (i.e. 127.0.0.1) and non-IPv4 addresses
      if (interface.family === 'IPv4' && !interface.internal) {
        return interface.address;
      }
    }
  }

  // Fallback to ip package
  return ip.address();
}

function showLocalAccess() {
  const localIP = getLocalIP();
  const localUrl = `http://${localIP}:${PORT}`;

  console.log('\n🌐 LOCAL NETWORK ACCESS');
  console.log('=' .repeat(50));
  console.log(`📱 Mobile URL: ${localUrl}`);
  console.log(`💻 Local URL:  http://localhost:${PORT}`);
  console.log(`🔗 IP Address: ${localIP}`);
  console.log('\n📱 QR Code for Mobile:');

  // Generate QR code
  qrcode.generate(localUrl, { small: true }, function(qrcode) {
    console.log(qrcode);
    console.log('\n📋 Instructions:');
    console.log('1. Make sure your phone and computer are on the same WiFi');
    console.log('2. Scan the QR code above with your phone camera');
    console.log('3. Or manually enter the Mobile URL in your phone browser');
    console.log('\n⚠️  Note: Both devices must be on the same network!');
    console.log('=' .repeat(50));
    console.log('\n🔄 Keeping this info displayed. Press Ctrl+C to stop.');

    // Keep the process running
    setInterval(() => {
      // Do nothing, just keep alive
    }, 30000); // Check every 30 seconds
  });
}

// Check if this script is being run directly
if (require.main === module) {
  showLocalAccess();
}

module.exports = { getLocalIP, showLocalAccess };
