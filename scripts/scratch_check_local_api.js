const http = require('http');

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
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
    const resPending = await fetchUrl('http://localhost:5000/api/delivery-boys/cash-collections');
    console.log("Local Pending Collections success:", resPending.body.success);
    const pendingData = resPending.body.data;
    console.log("Local Pending Collections count:", pendingData.length);
    if (pendingData.length > 0) {
      console.log("Sample pending collection:", pendingData[0]);
    }
    
    const resHistory = await fetchUrl('http://localhost:5000/api/delivery-boys/cash-history');
    console.log("\nLocal History Collections success:", resHistory.body.success);
    const historyData = resHistory.body.data;
    console.log("Local History Collections count:", historyData.length);
    if (historyData.length > 0) {
      console.log("Sample history collection:", historyData[0]);
    }
  } catch (err) {
    console.error("Error connecting to local server:", err.message);
  }
}

run();
