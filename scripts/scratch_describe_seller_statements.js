const { query } = require("./src/config/seller/database");

async function run() {
  try {
    const cols = await query("DESCRIBE seller_statements");
    console.log("Seller Statements columns:", cols.map(c => `${c.Field}: ${c.Type}`));
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

run();
