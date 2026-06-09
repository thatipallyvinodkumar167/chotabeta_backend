const { query } = require("./src/config/Admin/database");

async function run() {
  try {
    const total = await query("SELECT COUNT(*) AS count FROM seller_statements");
    const pending = await query("SELECT COUNT(*) AS count FROM seller_statements WHERE settlement_status = 'pending'");
    const settled = await query("SELECT COUNT(*) AS count FROM seller_statements WHERE settlement_status = 'settled'");
    
    console.log("Database Stats:");
    console.log("Total seller_statements:", total[0].count);
    console.log("Pending:", pending[0].count);
    console.log("Settled:", settled[0].count);
    
    const samplePending = await query("SELECT id, entry_type, amount, settlement_status FROM seller_statements WHERE settlement_status = 'pending' LIMIT 5");
    console.log("Sample pending:", samplePending);
    
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

run();
