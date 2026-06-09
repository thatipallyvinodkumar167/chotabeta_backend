const { query } = require("../../config/Admin/database");
const { asyncHandler } = require("../../utils/admin/async-handler");

const getOrderItems = asyncHandler(async (req, res) => {
  // We join orders, order_items, stores, and media to get the combined view shown in the UI
  const sql = `
    SELECT 
      oi.id AS id,
      o.id AS orderIdNumber,
      o.created_at AS orderDate,
      o.created_at AS createdAt,
      o.billing_name AS customerName,
      o.payment_method AS paymentMethod,
      o.is_rush_order AS isRushOrder,
      o.status AS orderStatus,
      oi.title AS productName,
      oi.variant_title AS variantName,
      s.name AS storeName,
      oi.sku AS sku,
      oi.quantity AS quantity,
      oi.price AS price,
      oi.subtotal AS subtotal,
      oi.status AS status,
      m.id AS mediaId,
      m.file_name AS productImage
    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    LEFT JOIN stores s ON oi.store_id = s.id
    LEFT JOIN (
      SELECT model_id, MIN(id) as first_media_id 
      FROM media 
      WHERE model_type = 'App\\\\Models\\\\Product' 
      GROUP BY model_id
    ) m_ref ON oi.product_id = m_ref.model_id
    LEFT JOIN media m ON m.id = m_ref.first_media_id
    ORDER BY o.created_at DESC
    LIMIT 100
  `;

  const orders = await query(sql);

  res.json({
    success: true,
    data: orders,
  });
});

const updateOrderItem = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!status) {
    return res.status(400).json({ success: false, message: "Status is required" });
  }

  const result = await query("UPDATE order_items SET status = ? WHERE id = ?", [status, id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ success: false, message: "Order item not found" });
  }

  res.json({
    success: true,
    message: "Order item updated successfully",
  });
});

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

const createOrderItem = asyncHandler(async (req, res) => {
  const { orderId, order_id, customerName, billing_name, productName, title, quantity, status, price } = req.body;

  const inputOrderId = orderId || order_id;
  let finalOrderId = null;

  if (inputOrderId) {
    const existingOrders = await query("SELECT id FROM orders WHERE id = ?", [inputOrderId]);
    if (existingOrders.length > 0) {
      finalOrderId = existingOrders[0].id;
    }
  }

  const pId = req.body.productId || req.body.product_id;
  const pvId = req.body.productVariantId || req.body.product_variant_id;
  const sId = req.body.storeId || req.body.store_id;

  // Fetch defaults if not passed to satisfy non-null foreign keys
  let finalProductId = pId;
  if (!finalProductId) {
    const products = await query("SELECT id FROM products LIMIT 1");
    finalProductId = products.length > 0 ? products[0].id : 1;
  }

  let finalVariantId = pvId;
  if (!finalVariantId) {
    const variants = await query("SELECT id FROM product_variants WHERE product_id = ? LIMIT 1", [finalProductId]);
    if (variants.length > 0) {
      finalVariantId = variants[0].id;
    } else {
      const allVariants = await query("SELECT id FROM product_variants LIMIT 1");
      finalVariantId = allVariants.length > 0 ? allVariants[0].id : 1;
    }
  }

  let finalStoreId = sId;
  if (!finalStoreId) {
    const stores = await query("SELECT id FROM stores LIMIT 1");
    finalStoreId = stores.length > 0 ? stores[0].id : 1;
  }

  const qty = parseInt(quantity) || 1;
  const prc = parseFloat(price) || 0;
  const subtotal = qty * prc;
  const statusStr = status || 'pending';
  const customerNameStr = customerName || billing_name || 'Walk-in Customer';

  if (!finalOrderId) {
    // We need to create a new order first. Get a default user and zone to satisfy foreign key constraints.
    const users = await query("SELECT id FROM users LIMIT 1");
    const defaultUserId = users.length > 0 ? users[0].id : 1;

    const zones = await query("SELECT id FROM delivery_zones LIMIT 1");
    const defaultZoneId = zones.length > 0 ? zones[0].id : 1;

    const uuid = generateUUID();

    const orderRes = await query(
      `INSERT INTO orders (
        uuid, user_id, slug, email, ip_address, currency_code, currency_rate,
        payment_method, payment_status, delivery_zone_id, wallet_balance,
        subtotal, total_payable, final_total, status,
        billing_name, billing_address_1, billing_landmark, billing_zip, billing_phone,
        billing_address_type, billing_latitude, billing_longitude, billing_city, billing_state,
        billing_country, billing_country_code,
        shipping_name, shipping_address_1, shipping_landmark, shipping_zip, shipping_phone,
        shipping_address_type, shipping_latitude, shipping_longitude, shipping_city, shipping_state,
        shipping_country, shipping_country_code,
        created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, '127.0.0.1', 'USD', 1.0,
        'cash', 'pending', ?, 0.00,
        ?, ?, ?, ?,
        ?, 'N/A', 'N/A', '000000', '0000000000',
        'home', 0.0, 0.0, 'N/A', 'N/A',
        'N/A', 'IN',
        ?, 'N/A', 'N/A', '000000', '0000000000',
        'home', 0.0, 0.0, 'N/A', 'N/A',
        'N/A', 'IN',
        NOW(), NOW()
      )`,
      [
        uuid, defaultUserId, uuid, 'walkin@chotabeta.com',
        defaultZoneId,
        subtotal, subtotal, subtotal, statusStr,
        customerNameStr, customerNameStr
      ]
    );
    finalOrderId = orderRes.insertId;
  }

  const titleToSet = title || productName || 'Product';
  const variantTitleToSet = req.body.variantTitle || req.body.variant_title || 'Standard';
  const skuToSet = req.body.sku || `SKU-${Date.now()}`;

  // Insert into order_items table
  await query(
    `INSERT INTO order_items (
      order_id, product_id, product_variant_id, store_id,
      title, variant_title, sku, quantity, price, subtotal, status,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
    [
      finalOrderId, finalProductId, finalVariantId, finalStoreId,
      titleToSet, variantTitleToSet, skuToSet, qty, prc, subtotal, statusStr
    ]
  );

  res.status(201).json({
    success: true,
    message: "Order item created successfully",
    data: {
      orderId: finalOrderId
    }
  });
});

const deleteOrderItem = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await query("DELETE FROM order_items WHERE id = ?", [id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ success: false, message: "Order item not found" });
  }

  res.json({
    success: true,
    message: "Order item deleted successfully",
  });
});

const getOrderDetails = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const orders = await query("SELECT * FROM orders WHERE id = ?", [id]);
  if (orders.length === 0) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }
  const items = await query("SELECT * FROM order_items WHERE order_id = ?", [id]);
  orders[0].items = items;
  res.json({ success: true, data: orders[0] });
});

const getOrderInvoice = asyncHandler(async (req, res) => {
  const { id } = req.query;
  const orders = await query("SELECT * FROM orders WHERE id = ?", [id]);
  if (orders.length === 0) {
    return res.status(404).send('<h1>Order not found</h1>');
  }
  const items = await query("SELECT * FROM order_items WHERE order_id = ?", [id]);
  let html = `<html><body><h1>Invoice for Order #${orders[0].id}</h1><p>Customer: ${orders[0].billing_name}</p><p>Total: $${orders[0].final_total}</p><table border="1"><tr><th>Product</th><th>Quantity</th><th>Price</th></tr>`;
  for (const item of items) {
    html += `<tr><td>${item.title}</td><td>${item.quantity}</td><td>$${item.price}</td></tr>`;
  }
  html += '</table></body></html>';
  res.send(html);
});

module.exports = {
  getOrderItems,
  updateOrderItem,
  createOrderItem,
  deleteOrderItem,
  getOrderDetails,
  getOrderInvoice,
};
