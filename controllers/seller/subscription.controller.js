const { query } = require("../../config/seller/database");
const { asyncHandler } = require("../../utils/seller/async-handler");

const index = asyncHandler(async (req, res) => {
  const plans = await query("SELECT * FROM subscription_plans WHERE status = 1");
  res.json({ success: true, data: plans });
});

const buy = asyncHandler(async (req, res) => {
  const { plan_id } = req.body;
  if (!plan_id) {
    return res.status(400).json({ success: false, message: "plan_id is required" });
  }
  
  // Create a mock purchase entry in seller_subscriptions
  const result = await query(
    `INSERT INTO seller_subscriptions (seller_id, plan_id, status, starts_at, ends_at, created_at, updated_at)
     VALUES (4, ?, 'active', NOW(), DATE_ADD(NOW(), INTERVAL 1 MONTH), NOW(), NOW())`,
    [plan_id]
  );
  
  res.json({
    success: true,
    message: "Subscription plan purchased successfully",
    data: { id: result.insertId }
  });
});

const current = asyncHandler(async (req, res) => {
  const subs = await query(
    `SELECT ss.*, sp.name as plan_name, sp.description as plan_description
     FROM seller_subscriptions ss
     JOIN subscription_plans sp ON ss.plan_id = sp.id
     WHERE ss.seller_id = 4 AND ss.status = 'active'
     LIMIT 1`
  );

  if (subs.length === 0) {
    return res.json({ success: true, data: null });
  }

  res.json({ success: true, data: subs[0] });
});

const history = asyncHandler(async (req, res) => {
  const list = await query(
    `SELECT ss.*, sp.name as plan_name
     FROM seller_subscriptions ss
     JOIN subscription_plans sp ON ss.plan_id = sp.id
     WHERE ss.seller_id = 4
     ORDER BY ss.created_at DESC`
  );
  res.json({ success: true, data: list });
});

const subscriptionView = asyncHandler(async (req, res) => {
  res.send("<h1>ChotaBeta Seller Web Subscription Board</h1>");
});

module.exports = {
  index,
  buy,
  current,
  history,
  subscriptionView
};
