const { query } = require("../../config/seller/database");
const { asyncHandler } = require("../../utils/seller/async-handler");

const getOrders = asyncHandler(async (req, res) => {
  const items = await query(
    `SELECT oi.id, oi.order_id, oi.created_at, 
            o.billing_name AS buyerName, o.payment_method AS paymentMethod, 
            o.is_rush_order AS isRushOrder, o.status AS orderStatus, 
            oi.title AS productName, oi.variant_title AS variantName, 
            s.name AS storeName, oi.sku, oi.quantity, oi.subtotal AS subTotal, 
            oi.status, m.id AS media_id, m.file_name AS media_file_name
     FROM order_items oi
     JOIN orders o ON oi.order_id = o.id
     JOIN stores s ON oi.store_id = s.id
     LEFT JOIN media m ON m.model_type = 'App\\\\Models\\\\Product' 
                      AND m.model_id = oi.product_id 
                      AND m.collection_name = 'main_image'
     WHERE s.seller_id = 4
     ORDER BY oi.created_at DESC`
  );

  const formattedItems = items.map(item => {
    let imageUrl = 'https://m.media-amazon.com/images/I/61m025r2kGL._SL1000_.jpg';
    if (item.media_id && item.media_file_name) {
      imageUrl = `https://superadmin.chotabeta.com/storage/${item.media_id}/${item.media_file_name}`;
    }
    return {
      id: item.id,
      orderId: item.order_id,
      orderTime: item.created_at,
      buyerName: item.buyerName,
      paymentMethod: item.paymentMethod,
      isRushDelivery: item.isRushOrder ? 'Yes' : 'No',
      orderStatus: item.orderStatus,
      productName: item.productName,
      variantName: item.variantName,
      storeName: item.storeName,
      sku: item.sku,
      quantity: item.quantity,
      subTotal: `₹${parseFloat(item.subTotal).toFixed(2)}`,
      status: item.status.toUpperCase(),
      statusType: item.status.toLowerCase(),
      imageUrl: imageUrl
    };
  });

  res.json({
    success: true,
    data: formattedItems
  });
});

const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const orders = await query(
    `SELECT o.*, so.total_price as seller_total_payable
     FROM orders o
     JOIN seller_orders so ON o.id = so.order_id
     WHERE o.id = ? AND so.seller_id = 4`,
    [id]
  );

  if (orders.length === 0) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  const order = orders[0];

  // Get order items for this seller (via store_id mapped to seller_id 4)
  const items = await query(
    `SELECT oi.*, m.id AS media_id, m.file_name AS media_file_name
     FROM order_items oi
     LEFT JOIN media m ON m.model_type = 'App\\\\Models\\\\Product' 
                      AND m.model_id = oi.product_id 
                      AND m.collection_name = 'main_image'
     WHERE oi.order_id = ? AND oi.store_id IN (SELECT id FROM stores WHERE seller_id = 4)`,
    [id]
  );

  // Format item image URLs
  const formattedItems = items.map(item => {
    let imageUrl = 'https://m.media-amazon.com/images/I/61m025r2kGL._SL1000_.jpg';
    if (item.media_id && item.media_file_name) {
      imageUrl = `https://superadmin.chotabeta.com/storage/${item.media_id}/${item.media_file_name}`;
    }
    return {
      ...item,
      image: imageUrl
    };
  });

  res.json({
    success: true,
    data: {
      ...order,
      items: formattedItems
    }
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const status = req.params.status || req.body.status;

  await query(
    'UPDATE orders SET status = ?, updated_at = NOW() WHERE id = ?',
    [status, id]
  );
  // Also update order_items status
  await query(
    'UPDATE order_items SET status = ?, updated_at = NOW() WHERE order_id = ? AND store_id IN (SELECT id FROM stores WHERE seller_id = 4)',
    [status, id]
  );
  res.json({ success: true, message: 'Order status updated successfully' });
});

const getReturns = asyncHandler(async (req, res) => {
  const returns = await query(
    `SELECT oir.*, oi.title as product_title, oi.variant_title, o.billing_name, o.created_at as order_date
     FROM order_item_returns oir
     JOIN order_items oi ON oir.order_item_id = oi.id
     JOIN orders o ON oir.order_id = o.id
     WHERE oir.seller_id = 4
     ORDER BY oir.created_at DESC`
  );
  res.json({ success: true, data: returns });
});

const updateReturnStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { return_status, seller_comment } = req.body;
  const approvedAt = return_status === 'seller_approved' ? 'NOW()' : 'NULL';
  
  await query(
    `UPDATE order_item_returns 
     SET return_status = ?, seller_comment = ?, seller_approved_at = ${approvedAt}, updated_at = NOW() 
     WHERE id = ? AND seller_id = 4`,
    [return_status, seller_comment || '', id]
  );
  res.json({ success: true, message: 'Return request updated successfully' });
});

const getOrdersView = asyncHandler(async (req, res) => {
  res.send("<h1>ChotaBeta Seller Web Orders Listing</h1>");
});

module.exports = {
  getOrders,
  getOrderById,
  updateOrderStatus,
  getReturns,
  updateReturnStatus,
  getOrdersView
};
