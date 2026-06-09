const http = require('http');

const data = JSON.stringify({
  order_id: 400,
  product_id: 19,
  store_id: 19,
  title: "new Apple",
  quantity: 2,
  price: 150.00,
  subtotal: 300.00,
  status: "pending"
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/order-items/create',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => {
    console.log('STATUS:', res.statusCode);
    console.log('HEADERS:', JSON.stringify(res.headers));
    console.log('BODY:', body);
    process.exit(res.statusCode === 201 ? 0 : 1);
  });
});

req.on('error', (e) => {
  console.error(`problem with request: ${e.message}`);
  process.exit(1);
});

req.write(data);
req.end();
