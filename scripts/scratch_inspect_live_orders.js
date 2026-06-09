const https = require('https');

function request(method, url, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const bodyStr = body ? JSON.stringify(body) : null;
    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    if (bodyStr) headers["Content-Length"] = Buffer.byteLength(bodyStr);

    const options = {
      hostname: parsed.hostname,
      port: parsed.port,
      path: parsed.pathname + parsed.search,
      method,
      headers,
    };

    const req = https.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on("error", reject);
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

async function run() {
  try {
    console.log("Logging into live production admin...");
    const loginRes = await request('POST', 'https://masterapis.chotabeta.com/api/auth/admin-login', {
      email: 'experts@chotabeta.com',
      password: 'Bharath@1985'
    });

    if (!loginRes.body.success || !loginRes.body.data || !loginRes.body.data.token) {
      console.error("Login failed:", loginRes.body);
      return;
    }
    const token = loginRes.body.data.token;
    console.log("Logged in successfully.");

    console.log("\nFetching live order items...");
    const itemsRes = await request('GET', 'https://masterapis.chotabeta.com/api/order-items?limit=5', null, token);
    console.log("Items Status:", itemsRes.status);
    if (itemsRes.body.success) {
      const data = itemsRes.body.data;
      console.log("Items count:", data ? data.length : 0);
      if (data && data.length > 0) {
        console.log("Sample order item:", JSON.stringify(data[0], null, 2));
      }
    } else {
      console.log("Items Response:", itemsRes.body);
    }

  } catch (err) {
    console.error("Error:", err.message);
  }
}

run();
