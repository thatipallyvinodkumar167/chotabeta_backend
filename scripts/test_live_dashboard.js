const https = require("https");

function testLiveDashboard() {
  const url = "https://masterapis.chotabeta.com/api/seller/dashboard/stats";
  
  https.get(url, (res) => {
    let data = "";
    res.on("data", (chunk) => {
      data += chunk;
    });
    res.on("end", () => {
      console.log("Status Code:", res.statusCode);
      try {
        const json = JSON.parse(data);
        console.log("Response Body (JSON):", JSON.stringify(json, null, 2));
      } catch (e) {
        console.log("Response Body (Raw):", data);
      }
    });
  }).on("error", (err) => {
    console.error("Error:", err.message);
  });
}

testLiveDashboard();
