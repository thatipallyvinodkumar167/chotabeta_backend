const { query } = require("../../config/seller/database");
const { asyncHandler } = require("../../utils/seller/async-handler");

const getWalletBalance = asyncHandler(async (req, res) => {
  const wallets = await query(
    "SELECT * FROM wallets WHERE user_id = 7 AND type = 'seller'"
  );

  if (wallets.length === 0) {
    return res.json({
      success: true,
      data: { balance: "0.00", blocked_balance: "0.00", currency_code: "USD" }
    });
  }

  res.json({
    success: true,
    data: wallets[0]
  });
});

const getTransactions = asyncHandler(async (req, res) => {
  const transactions = await query(
    `SELECT wt.*, o.billing_name
     FROM wallet_transactions wt
     LEFT JOIN orders o ON wt.order_id = o.id
     WHERE wt.wallet_id = (SELECT id FROM wallets WHERE user_id = 7 AND type = 'seller')
     ORDER BY wt.created_at DESC`
  );

  res.json({
    success: true,
    data: transactions
  });
});

const getWithdrawals = asyncHandler(async (req, res) => {
  const withdrawals = await query(
    'SELECT * FROM seller_withdrawal_requests WHERE seller_id = 4 ORDER BY created_at DESC'
  );
  res.json({
    success: true,
    data: withdrawals
  });
});

const requestWithdrawal = asyncHandler(async (req, res) => {
  const { amount, request_note } = req.body;
  const numAmount = parseFloat(amount);

  if (isNaN(numAmount) || numAmount <= 0) {
    return res.status(400).json({ success: false, message: 'Invalid withdrawal amount' });
  }

  // Check wallet balance
  const wallets = await query(
    "SELECT * FROM wallets WHERE user_id = 7 AND type = 'seller'"
  );

  if (wallets.length === 0 || parseFloat(wallets[0].balance) < numAmount) {
    return res.status(400).json({ success: false, message: 'Insufficient wallet balance' });
  }

  const wallet = wallets[0];

  // Begin transaction manually since we use query helper
  await query('START TRANSACTION');
  try {
    // 1. Create withdrawal request
    await query(
      `INSERT INTO seller_withdrawal_requests (user_id, seller_id, amount, status, request_note, created_at, updated_at)
       VALUES (7, 4, ?, 'pending', ?, NOW(), NOW())`,
      [numAmount, request_note || '']
    );

    // 2. Block balance in wallet
    await query(
      `UPDATE wallets 
       SET balance = balance - ?, blocked_balance = blocked_balance + ?, updated_at = NOW() 
       WHERE id = ?`,
      [numAmount, numAmount, wallet.id]
    );

    await query('COMMIT');
    res.json({ success: true, message: 'Withdrawal request submitted successfully' });
  } catch (error) {
    await query('ROLLBACK');
    throw error;
  }
});

const getWithdrawalHistory = asyncHandler(async (req, res) => {
  const withdrawals = await query(
    "SELECT * FROM seller_withdrawal_requests WHERE seller_id = 4 AND status != 'pending' ORDER BY created_at DESC"
  );
  res.json({ success: true, data: withdrawals });
});

const getWalletView = asyncHandler(async (req, res) => {
  res.send("<h1>ChotaBeta Seller Web Wallet Panel</h1>");
});

const getWithdrawalsView = asyncHandler(async (req, res) => {
  res.send("<h1>ChotaBeta Seller Web Withdrawals Panel</h1>");
});

const index = asyncHandler(async (req, res) => {
  const wallets = await query(
    "SELECT * FROM wallets WHERE user_id = 7 AND type = 'seller'"
  );
  const transactions = await query(
    `SELECT wt.*, o.billing_name
     FROM wallet_transactions wt
     LEFT JOIN orders o ON wt.order_id = o.id
     WHERE wt.wallet_id = (SELECT id FROM wallets WHERE user_id = 7 AND type = 'seller')
     ORDER BY wt.created_at DESC`
  );
  res.json({
    success: true,
    data: {
      balance: wallets.length > 0 ? wallets[0].balance : "0.00",
      blocked_balance: wallets.length > 0 ? wallets[0].blocked_balance : "0.00",
      currency_code: wallets.length > 0 ? wallets[0].currency_code : "USD",
      transactions
    }
  });
});

module.exports = {
  getWalletBalance,
  getTransactions,
  getWithdrawals,
  requestWithdrawal,
  getWithdrawalHistory,
  getWalletView,
  getWithdrawalsView,
  index,
  getWithdrawalRequests: getWithdrawals,
  createWithdrawalRequest: requestWithdrawal,
  history: getWithdrawalHistory
};
