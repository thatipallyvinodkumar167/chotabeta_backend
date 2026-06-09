const http = require("http");

function getLocalStores() {
  const url = "http://localhost:5000/api/stores";
  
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

getLocalStores();
