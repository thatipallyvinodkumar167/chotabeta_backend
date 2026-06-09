const { query } = require("./src/config/seller/database");

async function checkOrderItems() {
  try {
    const totalCount = await query("SELECT COUNT(*) AS count FROM order_items");
    console.log("Total order items in DB:", totalCount[0].count);

    if (totalCount[0].count > 0) {
      const sampleItems = await query("SELECT id, order_id, title, store_id FROM order_items LIMIT 5");
      console.log("Sample order items in DB:", sampleItems);

      const checkIds = [90, 91, 92, 93, 95, 96];
      const matchItems = await query(`SELECT id, order_id, title, store_id FROM order_items WHERE id IN (${checkIds.join(",")})`);
      console.log("Matching items for settlement references in DB:", matchItems);
    } else {
      console.log("No order items found in database at all!");
    }
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

checkOrderItems();
