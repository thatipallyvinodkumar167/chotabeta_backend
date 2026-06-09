const mysql = require("mysql2/promise");

async function run() {
  const config = {
    host: "masterapis.chotabeta.com",
    port: 3306,
    user: "chotabetasuresh_shanayamarketplace",
    password: "?drNLH_L@}gerS0Q",
    database: "chotabetasuresh_goexperts2026"
  };

  try {
    console.log("Connecting to remote DB:", config.host);
    const connection = await mysql.createConnection(config);
    console.log("Successfully connected to remote DB!");
    
    const [tables] = await connection.query("SHOW TABLES");
    console.log("- Total tables:", tables.length);
    
    const [count] = await connection.query("SELECT COUNT(*) AS count FROM seller_statements");
    console.log("- seller_statements row count:", count[0].count);
    
    await connection.end();
    process.exit(0);
  } catch (err) {
    console.error("Failed to connect to remote DB:", err.message);
    process.exit(1);
  }
}

run();
