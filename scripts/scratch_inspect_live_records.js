const https = require('https');

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    }).on('error', reject);
  });
}

async function run() {
  try {
    const resPending = await fetchUrl('https://masterapis.chotabeta.com/api/sellers/settlements');
    const data = resPending.body.data;
    const records = Array.isArray(data) ? data : (data?.settlements || []);
    console.log("Records length:", records.length);
    if (records.length > 0) {
      console.log("First 3 records:");
      console.log(JSON.stringify(records.slice(0, 3), null, 2));
      console.log("Last 3 records:");
      console.log(JSON.stringify(records.slice(-3), null, 2));
      
      // Count unique ids or list IDs
      const ids = records.map(r => r.id);
      console.log("IDs:", ids);
    }
  } catch (err) {
    console.error("Error:", err.message);
  }
}

run();
