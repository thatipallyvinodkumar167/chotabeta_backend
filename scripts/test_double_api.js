const https = require("https");

function testUrl(url) {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      resolve({ url, status: res.statusCode });
    }).on("error", (err) => {
      resolve({ url, status: 0, error: err.message });
    });
  });
}

async function run() {
  const r1 = await testUrl("https://masterapis.chotabeta.com/api/sellers/settlements?type=payout");
  console.log("Single /api result:", r1);

  const r2 = await testUrl("https://masterapis.chotabeta.com/api/api/sellers/settlements?type=payout");
  console.log("Double /api/api result:", r2);
}

run();
