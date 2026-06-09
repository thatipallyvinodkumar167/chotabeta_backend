const { query } = require("../../config/seller/database");
const { asyncHandler } = require("../../utils/seller/async-handler");

const getStats = asyncHandler(async (req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  let interval = '30 DAY';
  const rangeParam = req.query.range || '';
  const daysParam = parseInt(req.query.days);

  if (rangeParam === '7days' || daysParam === 7) {
    interval = '7 DAY';
  } else if (rangeParam === '3months' || daysParam === 90) {
    interval = '90 DAY';
  } else if (rangeParam === '30days' || daysParam === 30) {
    interval = '30 DAY';
  }

  // 1. Total Sales and Orders for seller ID 4 filtered by interval
  const salesResult = await query(
    `SELECT COALESCE(SUM(total_price), 0) AS total_sales, COUNT(*) AS total_orders 
     FROM seller_orders 
     WHERE seller_id = 4 AND created_at >= DATE_SUB(NOW(), INTERVAL ${interval})`
  );
  const totalSales = parseFloat(salesResult[0].total_sales).toFixed(2);
  const totalOrders = salesResult[0].total_orders;

  // 1b. Delivered orders count for seller 4 filtered by interval
  const deliveredResult = await query(
    `SELECT COUNT(*) AS count 
     FROM seller_orders so
     JOIN orders o ON so.order_id = o.id
     WHERE so.seller_id = 4 AND o.status = 'delivered' AND so.created_at >= DATE_SUB(NOW(), INTERVAL ${interval})`
  );
  const deliveredOrdersCount = deliveredResult[0].count;

  console.log(`[DEBUG stats] range: ${req.query.range}, days: ${req.query.days}, interval: ${interval}, totalOrders: ${totalOrders}, delivered: ${deliveredOrdersCount}, totalSales: ${totalSales}`);

  // 2. Total Products for seller ID 4 (lifetime inventory metric)
  const productsResult = await query(
    'SELECT COUNT(*) AS total_products FROM products WHERE seller_id = 4'
  );
  const totalProducts = productsResult[0].total_products;

  // 3. Wallet Balance for user 7 (seller owner, current snapshot metric)
  const walletResult = await query(
    "SELECT COALESCE(balance, 0) AS balance FROM wallets WHERE user_id = 7 AND type = 'seller'"
  );
  const walletBalance = walletResult.length > 0 ? parseFloat(walletResult[0].balance).toFixed(2) : "0.00";

  // 4. Monthly/Daily Chart Data filtered by interval
  const chartResult = await query(
    `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') as date, 
            COALESCE(SUM(total_price), 0) as sales, 
            COUNT(*) as orders 
     FROM seller_orders 
     WHERE seller_id = 4 AND created_at >= DATE_SUB(NOW(), INTERVAL ${interval})
     GROUP BY DATE_FORMAT(created_at, '%Y-%m-%d') 
     ORDER BY date ASC`
  );

  // 5. Recent Orders (always return the last 5 orders)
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
        walletBalance,
        deliveredOrdersCount,
        periodOrdersCount: totalOrders,
        periodDeliveredOrdersCount: deliveredOrdersCount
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

const getDashboardView = asyncHandler(async (req, res) => {
  res.send("<h1>ChotaBeta Seller Web Dashboard</h1>");
});

const getDashboardData = asyncHandler(async (req, res) => {
  let interval = '30 DAY';
  const rangeParam = req.query.range || '';
  const daysParam = parseInt(req.query.days);

  if (rangeParam === '7days' || daysParam === 7) {
    interval = '7 DAY';
  } else if (rangeParam === '3months' || daysParam === 90) {
    interval = '90 DAY';
  } else if (rangeParam === '30days' || daysParam === 30) {
    interval = '30 DAY';
  }

  const chartResult = await query(
    `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') as date, 
            COALESCE(SUM(total_price), 0) as sales, 
            COUNT(*) as orders 
     FROM seller_orders 
     WHERE seller_id = 4 AND created_at >= DATE_SUB(NOW(), INTERVAL ${interval})
     GROUP BY DATE_FORMAT(created_at, '%Y-%m-%d') 
     ORDER BY date ASC`
  );
  res.json({
    success: true,
    data: chartResult.map(c => ({
      date: c.date,
      sales: parseFloat(c.sales),
      orders: parseInt(c.orders)
    }))
  });
});

module.exports = {
  index: getStats,
  getDashboardData,
  getDashboardView
};
