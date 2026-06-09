const https = require('https');

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { timeout: 5000 }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error("Request timed out after 5s"));
    });
  });
}

async function run() {
  try {
    console.log("Fetching health endpoint...");
    const res = await fetchUrl('https://masterapis.chotabeta.com/health');
    console.log("Status:", res.status);
    console.log("Body:", res.body);
  } catch (err) {
    console.error("Error:", err.message);
  }
}

run();
