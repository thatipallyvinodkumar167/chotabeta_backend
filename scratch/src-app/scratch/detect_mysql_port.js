const net = require('net');

const portsToScan = [3306, 3307, 3308, 3309, 3310];

function checkPort(port) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    const timeout = 1000;

    socket.setTimeout(timeout);

    socket.on('connect', () => {
      socket.destroy();
      resolve({ port, status: 'open' });
    });

    socket.on('timeout', () => {
      socket.destroy();
      resolve({ port, status: 'timeout' });
    });

    socket.on('error', () => {
      socket.destroy();
      resolve({ port, status: 'closed' });
    });

    socket.connect(port, '127.0.0.1');
  });
}

async function scan() {
  console.log("Scanning local ports to find MySQL server...");
  const results = await Promise.all(portsToScan.map(checkPort));
  const openPorts = results.filter(r => r.status === 'open').map(r => r.port);
  
  if (openPorts.length > 0) {
    console.log(`\nFound open port(s) on 127.0.0.1: ${openPorts.join(', ')}`);
    console.log(`Suggested: set LOCAL_DB_PORT to ${openPorts[0]} in .env`);
  } else {
    console.log(`\nNo open ports found on ${portsToScan.join(', ')}. Is XAMPP started?`);
  }
  process.exit(0);
}

scan();
