const https = require("https");

function checkLiveHealth(path) {
  return new Promise((resolve) => {
    const url = `https://masterapis.chotabeta.com${path}`;
    https.get(url, (res) => {
      let data = "";
      res.on("data", (chunk) => { data += chunk; });
      res.on("end", () => {
        try {
          resolve({ path, status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ path, status: res.statusCode, body: data.slice(0, 200) });
        }
      });
    }).on("error", (err) => {
      resolve({ path, status: 0, error: err.message });
    });
  });
}

async function run() {
  const r1 = await checkLiveHealth("/health");
  console.log("Root health result:", r1);

  const r2 = await checkLiveHealth("/api/health");
  console.log("API health result:", r2);
}

run();
