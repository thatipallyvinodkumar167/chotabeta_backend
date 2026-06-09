const https = require("https");

function getLiveSettlements() {
  const url = "https://masterapis.chotabeta.com/api/seller/settlements?entry_type=credit&page=1&limit=10";
  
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

getLiveSettlements();
