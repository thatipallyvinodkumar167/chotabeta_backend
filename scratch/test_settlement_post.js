const http = require('http');

const data = JSON.stringify({
  seller_id: 4,
  amount: 5000.00,
  status: 'pending'
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/settlements',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  let responseData = '';
  console.log(`Status Code: ${res.statusCode}`);
  console.log(`Headers:`, res.headers);

  res.on('data', (chunk) => {
    responseData += chunk;
  });

  res.on('end', () => {
    console.log('Response Body:');
    try {
      console.log(JSON.stringify(JSON.parse(responseData), null, 2));
    } catch (e) {
      console.log(responseData);
    }
  });
});

req.on('error', (error) => {
  console.error('Error during request:', error);
});

req.write(data);
req.end();
