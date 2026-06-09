const mysql = require("mysql2/promise");

const url = "mysql://root:qgiysXerdQpUdJDzzFNygVDODmjXWwre@ballast.proxy.rlwy.net:22345/railway";

async function run() {
  try {
    const connection = await mysql.createConnection(url);
    console.log("Connected to Railway DB!");
    
    const [total] = await connection.query("SELECT COUNT(*) AS count FROM seller_statements");
    const [pending] = await connection.query("SELECT COUNT(*) AS count FROM seller_statements WHERE settlement_status = 'pending'");
    const [settled] = await connection.query("SELECT COUNT(*) AS count FROM seller_statements WHERE settlement_status = 'settled'");
    
    console.log("Railway DB Stats:");
    console.log("Total seller_statements:", total[0].count);
    console.log("Pending:", pending[0].count);
    console.log("Settled:", settled[0].count);
    
    await connection.end();
    process.exit(0);
  } catch (err) {
    console.error("Error connecting to Railway DB:", err);
    process.exit(1);
  }
}

run();
