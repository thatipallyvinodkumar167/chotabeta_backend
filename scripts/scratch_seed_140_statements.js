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
    
    console.log("Connected to local database chotabetasuresh_shanaya on port 3307.");

    // Find valid IDs
    const [stores] = await connection.query("SELECT id FROM stores LIMIT 1");
    const storeId = stores.length > 0 ? stores[0].id : null;
    
    const [orders] = await connection.query("SELECT id FROM orders LIMIT 1");
    const orderId = orders.length > 0 ? orders[0].id : null;
    
    const [products] = await connection.query("SELECT id FROM products LIMIT 1");
    const productId = products.length > 0 ? products[0].id : null;
    
    const [variants] = await connection.query("SELECT id FROM product_variants LIMIT 1");
    const productVariantId = variants.length > 0 ? variants[0].id : null;
    
    console.log("IDs found in DB:");
    console.log(`storeId: ${storeId}`);
    console.log(`orderId: ${orderId}`);
    console.log(`productId: ${productId}`);
    console.log(`productVariantId: ${productVariantId}`);
    
    // Count order_items
    const [itemCount] = await connection.query("SELECT COUNT(*) AS count FROM order_items");
    console.log(`order_items count: ${itemCount[0].count}`);

    // If any is null, let's create a mock entry!
    let finalStoreId = storeId;
    if (!finalStoreId) {
      const res = await connection.query("INSERT INTO stores (name, seller_id, created_at, updated_at) VALUES ('Test Store', 4, NOW(), NOW())");
      finalStoreId = res[0].insertId;
      console.log(`Created store: ${finalStoreId}`);
    }
    
    let finalOrderId = orderId;
    if (!finalOrderId) {
      const res = await connection.query("INSERT INTO orders (user_id, slug, status, subtotal, final_total, created_at, updated_at) VALUES (1, 'test-slug', 'delivered', 100, 100, NOW(), NOW())");
      finalOrderId = res[0].insertId;
      console.log(`Created order: ${finalOrderId}`);
    }
    
    let finalProductId = productId;
    if (!finalProductId) {
      const res = await connection.query("INSERT INTO products (title, status, created_at, updated_at) VALUES ('Test Product', 'active', NOW(), NOW())");
      finalProductId = res[0].insertId;
      console.log(`Created product: ${finalProductId}`);
    }
    
    let finalVariantId = productVariantId;
    if (!finalVariantId) {
      const res = await connection.query("INSERT INTO product_variants (product_id, title, price, stock, created_at, updated_at) VALUES (?, 'Test Variant', 100, 100, NOW(), NOW())", [finalProductId]);
      finalVariantId = res[0].insertId;
      console.log(`Created variant: ${finalVariantId}`);
    }

    // Now seed up to 140 order items
    const needed = 140 - itemCount[0].count;
    if (needed > 0) {
      const [maxIdRow] = await connection.query("SELECT MAX(id) AS max_id FROM order_items");
      let nextId = (maxIdRow[0].max_id || 0) + 1;
      
      console.log(`Seeding ${needed} order items starting at ID ${nextId}...`);
      for (let i = 0; i < needed; i++) {
        const id = nextId + i;
        const title = i % 2 === 0 ? "Fresh Chicken Curry Cut" : "Fresh Eggs Double Yolk";
        const variant = i % 2 === 0 ? "500g" : "6 Pcs";
        const price = i % 2 === 0 ? 149.00 : 75.00;

        await connection.query(`
          INSERT INTO order_items (id, order_id, store_id, product_id, product_variant_id, title, variant_title, price, quantity, status, admin_commission_amount, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 'Delivered', ?, NOW(), NOW())
        `, [id, finalOrderId, finalStoreId, finalProductId, finalVariantId, title, variant, price, (price * 0.03).toFixed(2)]);
      }
    }
    
    // Update all status to Delivered
    await connection.query("UPDATE order_items SET status = 'Delivered'");
    await connection.query("UPDATE orders SET status = 'delivered'");
    
    // Clear and insert exactly 140 seller_statements
    await connection.query("DELETE FROM seller_statements");
    
    const [allItems] = await connection.query("SELECT * FROM order_items");
    console.log(`Seeding 140 seller_statements from ${allItems.length} order items...`);
    
    for (const item of allItems) {
      const sellerId = 4;
      const amount = item.price * item.quantity;
      const description = `Seller earning for delivered Order Item #${item.id}`;
      
      await connection.query(`
        INSERT INTO seller_statements (
          seller_id, order_id, order_item_id, entry_type, amount, currency_code, 
          reference_type, reference_id, description, settlement_status, posted_at, created_at, updated_at
        ) VALUES (?, ?, ?, 'credit', ?, 'INR', 'order_item_delivery', ?, ?, 'pending', NOW(), NOW(), NOW())
      `, [sellerId, item.order_id, item.id, amount, String(item.id), description]);
    }
    
    const [finalCount] = await connection.query("SELECT COUNT(*) AS count FROM seller_statements");
    console.log(`Completed successfully! Total statements in DB: ${finalCount[0].count}`);

    await connection.end();
    process.exit(0);
  } catch (err) {
    console.error("Error in seeder:", err);
    process.exit(1);
  }
}

run();
