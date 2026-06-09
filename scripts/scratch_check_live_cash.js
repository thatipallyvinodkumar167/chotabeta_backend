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
    const res = await fetchUrl('https://masterapis.chotabeta.com/api/delivery-boys/cash-collections');
    console.log("Live Cash Collections API response success:", res.body.success);
    const collections = res.body.data;
    console.log("Live Cash Collections count:", collections.length);
    if (collections.length > 0) {
      console.log("Live Cash Collections sample:", JSON.stringify(collections.slice(0, 3), null, 2));
    }
  } catch (err) {
    console.error("Error:", err.message);
  }
}

run();
