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
    const resHistory = await fetchUrl('https://masterapis.chotabeta.com/api/sellers/settlements-history');
    console.log("Live History API response success:", resHistory.body.success);
    const historyData = resHistory.body.data;
    const historyRecords = Array.isArray(historyData) ? historyData : (historyData?.settlements || []);
    console.log("Live History records count:", historyRecords.length);
    
    const resPending = await fetchUrl('https://masterapis.chotabeta.com/api/sellers/settlements');
    console.log("Live Pending API response success:", resPending.body.success);
    const pendingData = resPending.body.data;
    const pendingRecords = Array.isArray(pendingData) ? pendingData : (pendingData?.settlements || []);
    console.log("Live Pending records count:", pendingRecords.length);
  } catch (err) {
    console.error("Error:", err.message);
  }
}

run();
