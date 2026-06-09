const { query } = require("./src/config/seller/database");

async function checkLocal41() {
  try {
    const statement41 = await query("SELECT * FROM seller_statements WHERE id = 41");
    console.log("Local Statement 41:", statement41);

    const statement40 = await query("SELECT * FROM seller_statements WHERE id = 40");
    console.log("Local Statement 40:", statement40);

    if (statement41.length > 0) {
      const refId = statement41[0].reference_id;
      const refType = statement41[0].reference_type;
      console.log(`Statement 41 Reference Type: ${refType}, Reference ID: ${refId}`);

      if (refId) {
        const item = await query("SELECT * FROM order_items WHERE id = ?", [refId]);
        console.log("Matching order item in local DB:", item);
      }
    }

    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

checkLocal41();
