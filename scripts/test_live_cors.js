const https = require("https");

function testLiveCors() {
  const options = {
    hostname: "masterapis.chotabeta.com",
    port: 443,
    path: "/api/seller/settlements?entry_type=credit&page=1&limit=10",
    method: "GET",
    headers: {
      "Origin": "https://chotabeta-nine.vercel.app",
      "Access-Control-Request-Method": "GET"
    }
  };

  const req = https.request(options, (res) => {
    console.log("Status Code:", res.statusCode);
    console.log("Response Headers:");
    console.log(JSON.stringify(res.headers, null, 2));
    
    let data = "";
    res.on("data", (chunk) => {
      data += chunk;
    });
    res.on("end", () => {
      console.log("\nResponse Body Length:", data.length);
    });
  });

  req.on("error", (err) => {
    console.error("Error:", err.message);
  });

  req.end();
}

testLiveCors();
