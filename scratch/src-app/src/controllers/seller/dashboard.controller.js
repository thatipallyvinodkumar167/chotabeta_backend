const { query } = require("../../config/seller/database");
const { asyncHandler } = require("../../utils/seller/async-handler");

const getStats = asyncHandler(async (req, res) => {
  // 1. Total Sales and Orders for seller ID 4
  const salesResult = await query(
    'SELECT COALESCE(SUM(total_price), 0) AS total_sales, COUNT(*) AS total_orders FROM seller_orders WHERE seller_id = 4'
  );
  const totalSales = parseFloat(salesResult[0].total_sales).toFixed(2);
  const totalOrders = salesResult[0].total_orders;

  // 2. Total Products for seller ID 4
  const productsResult = await query(
    'SELECT COUNT(*) AS total_products FROM products WHERE seller_id = 4'
  );
  const totalProducts = productsResult[0].total_products;

  // 3. Wallet Balance for user 7 (seller owner)
  const walletResult = await query(
    "SELECT COALESCE(balance, 0) AS balance FROM wallets WHERE user_id = 7 AND type = 'seller'"
  );
  const walletBalance = walletResult.length > 0 ? parseFloat(walletResult[0].balance).toFixed(2) : "0.00";

  // 4. Monthly/Daily Chart Data (grouped by date formatted to solve sql_mode=only_full_group_by error)
  const chartResult = await query(
    `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') as date, 
            COALESCE(SUM(total_price), 0) as sales, 
            COUNT(*) as orders 
     FROM seller_orders 
     WHERE seller_id = 4 
     GROUP BY DATE_FORMAT(created_at, '%Y-%m-%d') 
     ORDER BY date ASC`
  );

  // 5. Recent Orders
  const recentOrders = await query(
    `SELECT oi.id, oi.order_id, oi.created_at, 
            oi.title AS productName, oi.variant_title AS variant, 
            s.name AS storeName, oi.sku, oi.quantity, oi.subtotal AS total, 
            oi.status 
     FROM order_items oi 
     JOIN stores s ON oi.store_id = s.id 
     WHERE s.seller_id = 4 
     ORDER BY oi.created_at DESC 
     LIMIT 5`
  );

  res.json({
    success: true,
    data: {
      stats: {
        totalSales,
        totalOrders,
        totalProducts,
        walletBalance
      },
      chartData: chartResult.map(c => ({
        date: c.date,
        sales: parseFloat(c.sales),
        orders: parseInt(c.orders)
      })),
      recentOrders
    }
  });
});

module.exports = {
  getStats
};
