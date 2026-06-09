const { query } = require("../../config/Admin/database");
const { asyncHandler } = require("../../utils/admin/async-handler");

const getStats = asyncHandler(async (req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  let interval = '30 DAY';
  if (req.query.range === '7days') {
    interval = '7 DAY';
  } else if (req.query.range === '3months') {
    interval = '90 DAY';
  }

  // Filter orders count, revenue, and new users based on interval
  const [totalOrders] = await query(`SELECT COUNT(*) as count FROM orders WHERE created_at >= DATE_SUB(NOW(), INTERVAL ${interval})`);
  const [deliveredOrders] = await query(`SELECT COUNT(*) as count FROM orders WHERE status = 'delivered' AND created_at >= DATE_SUB(NOW(), INTERVAL ${interval})`);
  const [totalSellers] = await query("SELECT COUNT(*) as count FROM sellers");
  const [totalProducts] = await query("SELECT COUNT(*) as count FROM products");
  const [totalRevenue] = await query(`SELECT SUM(total_payable) as total FROM orders WHERE status = 'delivered' AND created_at >= DATE_SUB(NOW(), INTERVAL ${interval})`);
  const [totalDeliveryBoys] = await query("SELECT COUNT(*) as count FROM delivery_boys");
  const [newUsers] = await query(`SELECT COUNT(*) as count FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL ${interval})`);

  res.json({
    success: true,
    data: {
      ordersCount: totalOrders.count,
      deliveredOrdersCount: deliveredOrders.count,
      sellersCount: totalSellers.count,
      productsCount: totalProducts.count,
      revenue: totalRevenue.total || 0,
      deliveryBoysCount: totalDeliveryBoys.count,
      newUsersCount: newUsers.count
    }
  });
});

module.exports = {
  getStats
};
