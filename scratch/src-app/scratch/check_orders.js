const { query } = require("../src/config/Admin/database");

async function check() {
  try {
    const lastOrders = await query("SELECT id, uuid, status, created_at FROM orders ORDER BY id DESC LIMIT 5");
    console.log("LAST 5 ORDERS:", JSON.stringify(lastOrders, null, 2));

    const lastOrderItems = await query("SELECT id, order_id, title, product_id, store_id, price, quantity FROM order_items ORDER BY id DESC LIMIT 5");
    console.log("LAST 5 ORDER ITEMS:", JSON.stringify(lastOrderItems, null, 2));

    const sql = `
      SELECT 
        oi.id AS id,
        o.id AS orderIdNumber,
        o.created_at AS orderDate,
        oi.title AS productName,
        s.name AS storeName
      FROM orders o
      JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN stores s ON oi.store_id = s.id
      ORDER BY o.created_at DESC
      LIMIT 5
    `;
    const joined = await query(sql);
    console.log("JOINED RESULT:", JSON.stringify(joined, null, 2));

  } catch (err) {
    console.error(err);
  }
  process.exit(0);
}

check();
