const { query } = require("../../config/Admin/database");
const { asyncHandler } = require("../../utils/admin/async-handler");

// Get all settlements for seller_id = 4
const getSettlements = asyncHandler(async (req, res) => {
  const { entry_type, search, settlement_status, seller_id, sellerId } = req.query;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  let queryParams = [];
  let conditions = [];

  const targetSellerId = seller_id || sellerId;
  if (targetSellerId) {
    conditions.push("ss.seller_id = ?");
    queryParams.push(parseInt(targetSellerId));
  }

  if (entry_type) {
    conditions.push("ss.entry_type = ?");
    queryParams.push(entry_type);
  }

  if (settlement_status) {
    conditions.push("ss.settlement_status = ?");
    queryParams.push(settlement_status);
  }

  if (search) {
    conditions.push("(ss.description LIKE ? OR ss.reference_id LIKE ? OR ss.id LIKE ?)");
    queryParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  // Count total entries
  const countResult = await query(
    `SELECT COUNT(*) AS total FROM seller_statements ss ${whereClause}`,
    queryParams
  );
  const total = countResult[0].total;

  // Retrieve settlements with joined details
  let selectQuery = `
    SELECT 
      ss.*,
      COALESCE(ss.order_item_id, oi.id) AS join_order_item_id,
      COALESCE(ss.order_id, oi.order_id) AS join_order_id,
      oi.title AS join_title,
      oi.variant_title AS join_variant_title,
      oi.price AS join_price,
      oi.quantity AS join_quantity,
      oi.status AS join_status,
      o.created_at AS join_order_date,
      s.name AS join_store_name
    FROM seller_statements ss
    LEFT JOIN order_items oi ON (
      ss.order_item_id = oi.id 
      OR (ss.reference_type = 'order_item_delivery' AND ss.reference_id = CAST(oi.id AS CHAR))
    )
    LEFT JOIN orders o ON (ss.order_id = o.id OR oi.order_id = o.id)
    LEFT JOIN stores s ON oi.store_id = s.id
    ${whereClause}
    ORDER BY ss.id DESC
    LIMIT ? OFFSET ?
  `;
  
  const extendedParams = [...queryParams, limit, offset];
  const settlements = await query(selectQuery, extendedParams);

  // Format the settlements to append orderDetails, marketplaceFee, payoutAmount
  const formattedSettlements = [];
  for (let item of settlements) {
    const isPayout = item.entry_type === 'credit';
    
    // Default fallback values (matching screenshot)
    let orderId = item.join_order_id || 'N/A';
    let orderItemId = item.join_order_item_id || 'N/A';
    let title = item.join_title || item.description || 'Manual Settlement';
    let variant = item.join_variant_title || 'N/A';
    let storeName = item.join_store_name || 'N/A';
    const amount = parseFloat(item.amount);
    let orderDate = item.join_order_date 
      ? new Date(item.join_order_date).toISOString().split('T')[0] 
      : (item.posted_at ? new Date(item.posted_at).toISOString().split('T')[0] : 'N/A');
    let orderStatus = item.join_status || (item.reference_type === 'manual' ? 'N/A' : 'Completed');

    // If metadata contains product_id, try to fetch its title/details
    if (!item.join_title && item.meta) {
      try {
        const metaObj = typeof item.meta === 'string' ? JSON.parse(item.meta) : item.meta;
        if (metaObj && metaObj.product_id) {
          const prodResult = await query("SELECT title FROM products WHERE id = ?", [metaObj.product_id]);
          if (prodResult.length > 0) {
            title = prodResult[0].title;
          }
        }
      } catch (e) {
        // Ignore parse error
      }
    }

    // Try to get real order date/status if join_order_id exists
    if (!item.join_order_id && item.reference_id && !isNaN(item.reference_id)) {
      try {
        const oiResult = await query(
          `SELECT oi.*, o.created_at as order_date, s.name as store_name
           FROM order_items oi
           LEFT JOIN orders o ON oi.order_id = o.id
           LEFT JOIN stores s ON oi.store_id = s.id
           WHERE oi.id = ?`,
          [parseInt(item.reference_id)]
        );
        if (oiResult.length > 0) {
          const oiRow = oiResult[0];
          orderId = oiRow.order_id;
          orderItemId = oiRow.id;
          title = oiRow.title;
          variant = oiRow.variant_title;
          storeName = oiRow.store_name;
          orderDate = new Date(oiRow.order_date).toISOString().split('T')[0];
          orderStatus = oiRow.status;
        }
      } catch (err) {
        // Ignore error
      }
    }

    // Marketplace fee is 3% of amount
    const marketplaceFee = parseFloat((amount * 0.03).toFixed(2));
    const payoutAmount = parseFloat((amount - marketplaceFee).toFixed(2));

    formattedSettlements.push({
      ...item,
      orderDetails: {
        orderId,
        orderItemId,
        title,
        variant,
        storeName,
        amount,
        orderDate,
        orderStatus
      },
      marketplaceFee,
      payoutAmount
    });
  }

  res.json({
    success: true,
    data: {
      settlements: formattedSettlements,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

// Create a new settlement entry
const createSettlement = asyncHandler(async (req, res) => {
  const {
    entry_type,
    amount,
    currency_code,
    reference_type,
    reference_id,
    description,
    settlement_status,
    settlement_reference,
    meta
  } = req.body;

  const rawEntryType = entry_type || req.body.type || req.body.entryType || 'credit';
  const finalEntryType = ['credit', 'debit'].includes(rawEntryType.toLowerCase()) ? rawEntryType.toLowerCase() : 'credit';

  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount) || parsedAmount < 0) {
    return res.status(400).json({ success: false, message: "Invalid or missing amount" });
  }

  const sellerId = req.body.seller_id || req.body.sellerId || 4;

  const status = settlement_status || req.body.status || 'pending';
  const settledAt = status === 'settled' ? 'NOW()' : null;

  const sql = `
    INSERT INTO seller_statements (
      seller_id, entry_type, amount, currency_code, reference_type, 
      reference_id, description, meta, posted_at, settlement_status, 
      settled_at, settlement_reference, created_at, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, 
      ?, ?, ?, NOW(), ?, 
      ${settledAt ? 'NOW()' : 'NULL'}, ?, NOW(), NOW()
    )
  `;

  const params = [
    sellerId,
    finalEntryType,
    parsedAmount,
    currency_code || 'USD',
    reference_type || 'manual',
    reference_id || `MAN-${Date.now()}`,
    description || '',
    meta ? JSON.stringify(meta) : null,
    status,
    settlement_reference || null
  ];

  const result = await query(sql, params);

  res.json({
    success: true,
    message: "Settlement statement created successfully",
    data: { id: result.insertId }
  });
});

// Update a settlement entry
const updateSettlement = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    entry_type,
    amount,
    currency_code,
    reference_type,
    reference_id,
    description,
    settlement_status,
    settlement_reference,
    meta
  } = req.body;

  // Verify settlement exists
  const existing = await query(
    "SELECT * FROM seller_statements WHERE id = ?",
    [id]
  );

  if (existing.length === 0) {
    return res.status(404).json({ success: false, message: "Settlement statement not found" });
  }

  const statement = existing[0];
  const rawEntryType = entry_type || req.body.type || req.body.entryType || statement.entry_type;
  const updatedEntryType = ['credit', 'debit'].includes(rawEntryType.toLowerCase()) ? rawEntryType.toLowerCase() : statement.entry_type;
  
  let updatedAmount = statement.amount;
  if (amount !== undefined) {
    updatedAmount = parseFloat(amount);
    if (isNaN(updatedAmount) || updatedAmount < 0) {
      return res.status(400).json({ success: false, message: "Invalid amount" });
    }
  }

  const updatedStatus = settlement_status || req.body.status || statement.settlement_status;
  let settledAtSql = "settled_at"; // Keep existing
  
  if (settlement_status !== undefined || req.body.status !== undefined) {
    if (updatedStatus === 'settled' && statement.settlement_status !== 'settled') {
      settledAtSql = "NOW()";
    } else if (updatedStatus === 'pending') {
      settledAtSql = "NULL";
    }
  }

  const sql = `
    UPDATE seller_statements
    SET entry_type = ?,
        amount = ?,
        currency_code = ?,
        reference_type = ?,
        reference_id = ?,
        description = ?,
        meta = ?,
        settlement_status = ?,
        settled_at = ${settledAtSql},
        settlement_reference = ?,
        updated_at = NOW()
    WHERE id = ?
  `;

  const params = [
    updatedEntryType,
    updatedAmount,
    currency_code || statement.currency_code,
    reference_type || statement.reference_type,
    reference_id || statement.reference_id,
    description !== undefined ? description : statement.description,
    meta ? JSON.stringify(meta) : statement.meta,
    updatedStatus,
    settlement_reference !== undefined ? settlement_reference : statement.settlement_reference,
    id
  ];

  await query(sql, params);

  res.json({
    success: true,
    message: "Settlement statement updated successfully"
  });
});

// Delete a settlement entry
const deleteSettlement = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Verify exists
  const existing = await query(
    "SELECT * FROM seller_statements WHERE id = ?",
    [id]
  );

  if (existing.length === 0) {
    return res.status(404).json({ success: false, message: "Settlement statement not found" });
  }

  await query(
    "DELETE FROM seller_statements WHERE id = ?",
    [id]
  );

  res.json({
    success: true,
    message: "Settlement statement deleted successfully"
  });
});

module.exports = {
  getSettlements,
  createSettlement,
  updateSettlement,
  deleteSettlement
};
