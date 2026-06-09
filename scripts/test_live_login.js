const https = require("https");

function testLiveLogin() {
  const postData = JSON.stringify({
    email: "grocery.cb@gmail.com",
    password: "Chotabeta@2026"
  });

  const options = {
    hostname: "masterapis.chotabeta.com",
    port: 443,
    path: "/api/seller/auth/login",
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Content-Length": Buffer.byteLength(postData)
    }
  };

  const req = https.request(options, (res) => {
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
  });

  req.on("error", (err) => {
    console.error("Error during request:", err.message);
  });

  req.write(postData);
  req.end();
}

testLiveLogin();
