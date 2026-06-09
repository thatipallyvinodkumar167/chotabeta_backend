const http = require('http');

function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5008,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({
            statusCode: res.statusCode,
            body: JSON.parse(data)
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            body: data
          });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  try {
    console.log("--- Starting Seller Endpoints Verification ---");

    console.log("\n1. Testing Health Endpoint");
    const health = await request('GET', '/health');
    console.log("Health Status:", health.statusCode);
    console.log("Health Body:", health.body);

    console.log("\n2. Testing Seller Login");
    const login = await request('POST', '/api/seller/login', {
      email: 'grocery.cb@gmail.com',
      password: 'Chotabeta@2026'
    });
    console.log("Login Status:", login.statusCode);
    console.log("Login Success:", login.body.success);
    console.log("Permissions count:", login.body.assigned_permissions ? login.body.assigned_permissions.length : 0);

    console.log("\n3. Testing Seller Profile (/me)");
    const me = await request('GET', '/api/seller/me');
    console.log("Profile Status:", me.statusCode);
    console.log("Profile Data (User ID):", me.body.data ? me.body.data.id : 'N/A');

    console.log("\n4. Testing Dashboard Stats");
    const dashboard = await request('GET', '/api/seller/dashboard');
    console.log("Dashboard Status:", dashboard.statusCode);
    console.log("Dashboard Data (Stats):", dashboard.body.data ? dashboard.body.data.stats : 'N/A');

    console.log("\n5. Testing Store Config");
    const store = await request('GET', '/api/seller/store');
    console.log("Store Status:", store.statusCode);
    console.log("Store Name:", store.body.data ? store.body.data.name : 'N/A');

    console.log("\n6. Testing Wallet");
    const wallet = await request('GET', '/api/seller/wallet');
    console.log("Wallet Status:", wallet.statusCode);
    console.log("Wallet Balance:", wallet.body.data ? wallet.body.data.balance : 'N/A');

    console.log("\n7. Testing Products List");
    const products = await request('GET', '/api/seller/products');
    console.log("Products Status:", products.statusCode);
    console.log("Products Count:", products.body.data && products.body.data.products ? products.body.data.products.length : 'N/A');

    console.log("\n8. Testing Orders List");
    const orders = await request('GET', '/api/seller/orders');
    console.log("Orders Status:", orders.statusCode);
    console.log("Orders Count:", orders.body.data ? orders.body.data.length : 'N/A');

    console.log("\n9. Testing Subscription Plans");
    const plans = await request('GET', '/api/seller/subscription-plans');
    console.log("Plans Status:", plans.statusCode);
    console.log("Plans Count:", plans.body.data ? plans.body.data.length : 'N/A');

    console.log("\n10. Testing Product FAQs");
    const faqs = await request('GET', '/api/seller/product-faqs');
    console.log("FAQs Status:", faqs.statusCode);
    console.log("FAQs Count:", faqs.body.data ? faqs.body.data.length : 'N/A');

    console.log("\n11. Testing Seller Web Login View");
    const webLogin = await request('GET', '/seller/login');
    console.log("Web Login HTML Response (First 35 chars):", webLogin.body.substring(0, 35));

    console.log("\n--- Verification Completed Successfully! ---");
    process.exit(0);
  } catch (error) {
    console.error("Test failed with error:", error);
    process.exit(1);
  }
}

runTests();
