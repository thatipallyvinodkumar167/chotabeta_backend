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
    console.log("Logged in successfully. Token length:", token.length);

    console.log("\nFetching live delivery boys...");
    const boysRes = await request('GET', 'https://masterapis.chotabeta.com/api/delivery-boys?limit=5', null, token);
    console.log("Boys Status:", boysRes.status);
    if (boysRes.body.success) {
      console.log("Boys sample:", JSON.stringify(boysRes.body.data.slice(0, 2), null, 2));
    }

    console.log("\nFetching live cash collections...");
    const pendingRes = await request('GET', 'https://masterapis.chotabeta.com/api/delivery-boys/cash-collections', null, token);
    console.log("Pending Status:", pendingRes.status);
    if (pendingRes.body.success) {
      const data = pendingRes.body.data;
      console.log("Pending collections count:", data ? data.length : 0);
      if (data && data.length > 0) {
        console.log("Sample pending collections:", JSON.stringify(data.slice(0, 3), null, 2));
      }
    } else {
      console.log("Pending Response:", pendingRes.body);
    }

    console.log("\nFetching live earnings...");
    const earningsRes = await request('GET', 'https://masterapis.chotabeta.com/api/delivery-boys/earnings', null, token);
    console.log("Earnings Status:", earningsRes.status);
    if (earningsRes.body.success) {
      const data = earningsRes.body.data;
      console.log("Earnings count:", data ? data.length : 0);
      if (data && data.length > 0) {
        console.log("Sample earnings:", JSON.stringify(data.slice(0, 3), null, 2));
      }
    }

    console.log("\nFetching live withdrawals...");
    const withdrawalsRes = await request('GET', 'https://masterapis.chotabeta.com/api/delivery-boys/withdrawals', null, token);
    console.log("Withdrawals Status:", withdrawalsRes.status);
    if (withdrawalsRes.body.success) {
      const data = withdrawalsRes.body.data;
      console.log("Withdrawals count:", data ? data.length : 0);
      if (data && data.length > 0) {
        console.log("Sample withdrawals:", JSON.stringify(data.slice(0, 3), null, 2));
      }
    }

    console.log("\nFetching live cash history...");
    const historyRes = await request('GET', 'https://masterapis.chotabeta.com/api/delivery-boys/cash-history', null, token);
    console.log("History Status:", historyRes.status);
    if (historyRes.body.success) {
      const data = historyRes.body.data;
      console.log("History collections count:", data ? data.length : 0);
      if (data && data.length > 0) {
        console.log("Sample history collections:", JSON.stringify(data.slice(0, 3), null, 2));
      }
    } else {
      console.log("History Response:", historyRes.body);
    }

  } catch (err) {
    console.error("Error:", err.message);
  }
}

run();
