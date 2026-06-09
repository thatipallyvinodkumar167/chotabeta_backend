const http = require('http');

const endpoints = [
  '/api/delivery-boys/earnings',
  '/api/delivery-boys/cash-collections',
  '/api/delivery-boys',
  '/api/settlements',
  '/api/banners'
];

function testEndpoint(path) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log(`Path: ${path}`);
        console.log(`Status: ${res.statusCode}`);
        try {
          const parsed = JSON.parse(data);
          console.log(`Response keys:`, Object.keys(parsed));
          if (parsed.success) {
            console.log(`Success: true, data count:`, Array.isArray(parsed.data) ? parsed.data.length : (parsed.data.settlements ? parsed.data.settlements.length : 'not array'));
          } else {
            console.log(`Success: false, message:`, parsed.message);
          }
        } catch (e) {
          console.log('Non-JSON response:', data.substring(0, 100));
        }
        console.log('--------------------------------------------------');
        resolve();
      });
    });

    req.on('error', (err) => {
      console.log(`Path: ${path} failed: ${err.message}`);
      console.log('--------------------------------------------------');
      resolve();
    });

    req.end();
  });
}

async function runAll() {
  for (const path of endpoints) {
    await testEndpoint(path);
  }
}

runAll();
