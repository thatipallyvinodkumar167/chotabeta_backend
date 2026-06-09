const http = require("http");

function getLocalSettlements() {
  const url = "http://localhost:5008/api/seller/settlements?entry_type=credit&page=1&limit=10";
  
  http.get(url, (res) => {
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

getLocalSettlements();
