const { query } = require("./src/config/seller/database");

async function seedSettlementItems() {
  try {
    // 1. Get all unique reference IDs that are order items
    const refRows = await query(`
      SELECT DISTINCT reference_id 
      FROM seller_statements 
      WHERE reference_type = 'order_item_delivery' 
        AND reference_id IS NOT NULL 
        AND reference_id != ''
    `);
    
    const refIds = refRows.map(r => parseInt(r.reference_id)).filter(id => !isNaN(id));
    console.log(`Found ${refIds.length} referenced order item IDs in seller statements:`, refIds);

    if (refIds.length === 0) {
      console.log("No referenced order item IDs to seed.");
      process.exit(0);
    }

    // 2. Ensure we have a default store in DB to associate items with
    let storeId = 1;
    const storeRows = await query("SELECT id FROM stores LIMIT 1");
    if (storeRows.length > 0) {
      storeId = storeRows[0].id;
    } else {
      console.log("Creating a mock store...");
      await query(`
        INSERT INTO stores (id, name, seller_id, created_at, updated_at) 
        VALUES (1, 'Jagadeeswar Chicken Centre', 4, NOW(), NOW())
      `);
      storeId = 1;
    }
    console.log("Using Store ID:", storeId);

    // 3. Find a valid delivery zone ID
    let deliveryZoneId = null;
    const zoneRows = await query("SELECT id FROM delivery_zones LIMIT 1");
    if (zoneRows.length > 0) {
      deliveryZoneId = zoneRows[0].id;
      console.log("Using existing Delivery Zone ID:", deliveryZoneId);
    } else {
      console.log("Creating a mock delivery zone...");
      const zoneRes = await query(`
        INSERT INTO delivery_zones (name, status, created_at, updated_at)
        VALUES ('Default Zone', 'active', NOW(), NOW())
      `);
      deliveryZoneId = zoneRes.insertId;
      console.log("Created Delivery Zone ID:", deliveryZoneId);
    }

    // 4. Find a valid product variant and corresponding product
    let productId = null;
    let productVariantId = null;
    const variantRows = await query("SELECT id, product_id FROM product_variants LIMIT 1");
    if (variantRows.length > 0) {
      productVariantId = variantRows[0].id;
      productId = variantRows[0].product_id;
      console.log("Using existing Product Variant ID:", productVariantId, "and Product ID:", productId);
    } else {
      console.log("Creating a mock product and variant...");
      const prodRes = await query(`
        INSERT INTO products (title, status, created_at, updated_at)
        VALUES ('Fresh Chicken Liver', 'active', NOW(), NOW())
      `);
      productId = prodRes.insertId;
      const varRes = await query(`
        INSERT INTO product_variants (product_id, title, price, stock, created_at, updated_at)
        VALUES (?, '200g', 49.00, 100, NOW(), NOW())
      `, [productId]);
      productVariantId = varRes.insertId;
      console.log("Created Product ID:", productId, "Variant ID:", productVariantId);
    }

    // 5. Ensure we have a default order in DB
    let orderId = 278;
    const orderRows = await query("SELECT id FROM orders WHERE id = 278");
    if (orderRows.length === 0) {
      console.log("Creating a mock order #278...");
      await query(`
        INSERT INTO orders (id, user_id, slug, status, subtotal, final_total, delivery_zone_id, created_at, updated_at) 
        VALUES (278, 7, 'ORD-278', 'delivered', 1500.00, 1500.00, ?, '2026-05-31 22:47:12', '2026-05-31 22:47:12')
      `, [deliveryZoneId]);
    }

    // 6. Seed each missing order item
    let seededCount = 0;
    for (const id of refIds) {
      const exists = await query("SELECT id FROM order_items WHERE id = ?", [id]);
      if (exists.length === 0) {
        // Map realistic product titles based on common references
        let title = "Fresh Chicken Liver - Hygienically Cleaned & Ready to Cook";
        let variant = "200g";
        let price = 49.00;
        
        if (id % 3 === 0) {
          title = "Fresh Chicken Gizzard - Cleaned & Ready to Cook";
          variant = "500g";
          price = 120.00;
        } else if (id % 2 === 0) {
          title = "Fresh Chicken Leg Pieces";
          variant = "1 Kg";
          price = 320.00;
        }

        console.log(`Seeding missing order item #${id} (${title})...`);
        await query(`
          INSERT INTO order_items (id, order_id, store_id, product_id, product_variant_id, title, variant_title, price, quantity, status, admin_commission_amount, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 'Delivered', 0.00, NOW(), NOW())
        `, [id, orderId, storeId, productId, productVariantId, title, variant, price]);
        seededCount++;
      }
    }

    console.log(`Successfully seeded ${seededCount} missing order items locally!`);
    process.exit(0);
  } catch (err) {
    console.error("Seeding error:", err);
    process.exit(1);
  }
}

seedSettlementItems();
