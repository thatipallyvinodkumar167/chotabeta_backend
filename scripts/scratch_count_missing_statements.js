const mysql = require("mysql2/promise");

async function run() {
  try {
    const connection = await mysql.createConnection({
      host: "127.0.0.1",
      port: 3307,
      user: "root",
      password: "",
      database: "chotabetasuresh_shanaya"
    });
    
    // 1. Total order_items
    const [orderItems] = await connection.query("SELECT COUNT(*) AS count FROM order_items");
    console.log("Total order_items:", orderItems[0].count);
    
    // 2. Count delivered order items
    const [deliveredItems] = await connection.query("SELECT COUNT(*) AS count FROM order_items WHERE status = 'delivered' OR status = 'Completed'");
    console.log("Delivered/Completed order_items:", deliveredItems[0].count);
    
    // 3. Count order items with a corresponding entry in seller_statements
    const [linkedStatements] = await connection.query(`
      SELECT COUNT(DISTINCT oi.id) AS count 
      FROM order_items oi
      JOIN seller_statements ss ON (
        ss.order_item_id = oi.id 
        OR (ss.reference_type = 'order_item_delivery' AND ss.reference_id = CAST(oi.id AS CHAR))
      )
    `);
    console.log("Order items already linked to seller_statements:", linkedStatements[0].count);
    
    // 4. Print list of statuses of order items
    const [statuses] = await connection.query("SELECT status, COUNT(*) AS count FROM order_items GROUP BY status");
    console.log("Order items count by status:");
    console.log(statuses);

    await connection.end();
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

run();
