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
    // 1. Fetch default
    const resDefault = await fetchUrl('https://masterapis.chotabeta.com/api/sellers/settlements');
    const recordsDefault = Array.isArray(resDefault.body.data) ? resDefault.body.data : (resDefault.body.data?.settlements || []);
    console.log("Default Fetch records:", recordsDefault.length);
    
    // 2. Fetch with limit=100
    const resLimit100 = await fetchUrl('https://masterapis.chotabeta.com/api/sellers/settlements?limit=100');
    const recordsLimit100 = Array.isArray(resLimit100.body.data) ? resLimit100.body.data : (resLimit100.body.data?.settlements || []);
    console.log("Fetch limit=100 records:", recordsLimit100.length);

    // 3. Fetch with page=2
    const resPage2 = await fetchUrl('https://masterapis.chotabeta.com/api/sellers/settlements?page=2');
    const recordsPage2 = Array.isArray(resPage2.body.data) ? resPage2.body.data : (resPage2.body.data?.settlements || []);
    console.log("Fetch page=2 records:", recordsPage2.length);
    
    // 4. Fetch with entry_type=credit & other options
    const resCredit = await fetchUrl('https://masterapis.chotabeta.com/api/sellers/settlements?entry_type=credit&limit=200');
    const recordsCredit = Array.isArray(resCredit.body.data) ? resCredit.body.data : (resCredit.body.data?.settlements || []);
    console.log("Fetch entry_type=credit & limit=200 records:", recordsCredit.length);

  } catch (err) {
    console.error("Error:", err.message);
  }
}

run();
