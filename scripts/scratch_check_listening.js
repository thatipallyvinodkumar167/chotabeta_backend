const net = require('net');

function checkPort(port) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(1000);
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.on('error', () => {
      resolve(false);
    });
    socket.connect(port, '127.0.0.1');
  });
}

async function run() {
  const ports = [5000, 5008, 3000, 3001, 3306, 3307];
  for (const port of ports) {
    const active = await checkPort(port);
    console.log(`Port ${port} is ${active ? 'ACTIVE' : 'INACTIVE'}`);
  }
}

run();
