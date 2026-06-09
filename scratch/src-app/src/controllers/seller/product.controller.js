const { query } = require("../../config/seller/database");
const { asyncHandler } = require("../../utils/seller/async-handler");

const getProducts = asyncHandler(async (req, res) => {
  const search = req.query.search || '';
  const categoryId = req.query.category || '';
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  let queryParams = [4]; // seller_id
  let whereClause = 'WHERE p.seller_id = ? AND p.deleted_at IS NULL';

  if (search) {
    whereClause += ' AND p.title LIKE ?';
    queryParams.push(`%${search}%`);
  }

  if (categoryId) {
    whereClause += ' AND p.category_id = ?';
    queryParams.push(categoryId);
  }

  // Get total count
  const countResult = await query(
    `SELECT COUNT(*) AS total FROM products p ${whereClause}`,
    queryParams
  );
  const total = countResult[0].total;

  // Get products with categories and main image
  let selectQuery = `
    SELECT p.*, c.title AS category_title, m.id AS media_id, m.file_name AS media_file_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN media m ON m.model_type = 'App\\\\Models\\\\Product' 
                     AND m.model_id = p.id 
                     AND m.collection_name = 'main_image'
    ${whereClause}
    ORDER BY p.id DESC
    LIMIT ? OFFSET ?
  `;

  queryParams.push(limit, offset);

  const products = await query(selectQuery, queryParams);

  // Map image URLs
  const formattedProducts = products.map(prod => {
    let imageUrl = 'https://m.media-amazon.com/images/I/61m025r2kGL._SL1000_.jpg'; // Fallback mockup image
    if (prod.media_id && prod.media_file_name) {
      imageUrl = `https://superadmin.chotabeta.com/storage/${prod.media_id}/${prod.media_file_name}`;
    }

    return {
      id: prod.id,
      title: prod.title,
      type: prod.type,
      status: prod.status,
      verification_status: prod.verification_status,
      category_title: prod.category_title || 'Uncategorized',
      category_id: prod.category_id,
      brand_id: prod.brand_id,
      image: imageUrl,
      short_description: prod.short_description,
      description: prod.description,
      indicator: prod.indicator,
      minimum_order_quantity: prod.minimum_order_quantity,
      is_returnable: prod.is_returnable,
      is_cancelable: prod.is_cancelable,
      hsn_code: prod.hsn_code
    };
  });

  // For each product, fetch its pricing/stock from store_product_variants
  for (let prod of formattedProducts) {
    const variants = await query(
      `SELECT pv.id, pv.title, pv.barcode, spv.price, spv.special_price, spv.stock, spv.sku
       FROM product_variants pv
       LEFT JOIN store_product_variants spv ON pv.id = spv.product_variant_id
       WHERE pv.product_id = ? AND pv.deleted_at IS NULL`,
      [prod.id]
    );
    prod.variants = variants;
  }

  res.json({
    success: true,
    data: {
      products: formattedProducts,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const products = await query(
    `SELECT p.*, c.title AS category_title 
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.id = ? AND p.seller_id = 4 AND p.deleted_at IS NULL`,
    [id]
  );

  if (products.length === 0) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  const prod = products[0];

  // Get image
  const mediaResult = await query(
    `SELECT id, file_name FROM media 
     WHERE model_type = 'App\\\\Models\\\\Product' AND model_id = ? AND collection_name = 'main_image'`,
    [id]
  );
  let imageUrl = 'https://m.media-amazon.com/images/I/61m025r2kGL._SL1000_.jpg';
  if (mediaResult.length > 0) {
    imageUrl = `https://superadmin.chotabeta.com/storage/${mediaResult[0].id}/${mediaResult[0].file_name}`;
  }

  // Get variants
  const variants = await query(
    `SELECT pv.*, spv.price, spv.special_price, spv.stock, spv.sku, spv.id AS store_variant_id
     FROM product_variants pv
     LEFT JOIN store_product_variants spv ON pv.id = spv.product_variant_id
     WHERE pv.product_id = ? AND pv.deleted_at IS NULL`,
    [id]
  );

  res.json({
    success: true,
    data: {
      ...prod,
      image: imageUrl,
      variants
    }
  });
});

const createProduct = asyncHandler(async (req, res) => {
  const {
    title, category_id, brand_id, type, short_description, description,
    indicator, minimum_order_quantity, is_returnable, is_cancelable, hsn_code,
    variants
  } = req.body;

  const uuid = require('crypto').randomUUID();

  // 1. Insert product
  const prodResult = await query(
    `INSERT INTO products (
      uuid, seller_id, category_id, brand_id, title, slug, type, 
      short_description, description, indicator, minimum_order_quantity, 
      is_returnable, is_cancelable, hsn_code, status, verification_status, tags, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', 'approved', '', NOW(), NOW())`,
    [
      uuid, 4, category_id, brand_id || null, title, title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), type || 'simple',
      short_description || '', description || '', indicator || 'veg', minimum_order_quantity || 1,
      is_returnable || '0', is_cancelable || '0', hsn_code || '',
    ]
  );
  const productId = prodResult.insertId;

  // 2. Insert variants and store variants
  if (variants && variants.length > 0) {
    for (let v of variants) {
      const vUuid = require('crypto').randomUUID();
      const vResult = await query(
        `INSERT INTO product_variants (
          uuid, product_id, title, slug, barcode, availability, is_default, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, 1, 0, NOW(), NOW())`,
        [vUuid, productId, v.title || title, (v.title || title).toLowerCase().replace(/[^a-z0-9]+/g, '-'), v.barcode || '',]
      );
      const variantId = vResult.insertId;

      // Insert into store_product_variants for store_id 12 (YVG General Stores)
      await query(
        `INSERT INTO store_product_variants (
          product_variant_id, store_id, sku, price, special_price, cost, stock, created_at, updated_at
        ) VALUES (?, 12, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [variantId, v.sku || '', v.price || 0, v.special_price || v.price || 0, v.cost || 0, v.stock || 0]
      );
    }
  } else {
    // Create default variant for simple product
    const vUuid = require('crypto').randomUUID();
    const vResult = await query(
      `INSERT INTO product_variants (
        uuid, product_id, title, slug, barcode, availability, is_default, created_at, updated_at
      ) VALUES (?, ?, ?, ?, '', 1, 1, NOW(), NOW())`,
      [vUuid, productId, title, title.toLowerCase().replace(/[^a-z0-9]+/g, '-')]
    );
    const variantId = vResult.insertId;

    await query(
      `INSERT INTO store_product_variants (
        product_variant_id, store_id, sku, price, special_price, cost, stock, created_at, updated_at
      ) VALUES (?, 12, ?, ?, ?, 0, ?, NOW(), NOW())`,
      [variantId, 'sku-' + productId, req.body.price || 0, req.body.special_price || req.body.price || 0, req.body.stock || 0]
    );
  }

  res.json({ success: true, message: 'Product created successfully', productId });
});

const updateProductStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // active, draft
  await query(
    'UPDATE products SET status = ?, updated_at = NOW() WHERE id = ? AND seller_id = 4',
    [status, id]
  );
  res.json({ success: true, message: 'Product status updated successfully' });
});

const updateProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    title, category_id, brand_id, type, short_description, description,
    indicator, minimum_order_quantity, is_returnable, is_cancelable, hsn_code, status
  } = req.body;

  await query(
    `UPDATE products 
     SET title = ?, category_id = ?, brand_id = ?, type = ?, short_description = ?, 
         description = ?, indicator = ?, minimum_order_quantity = ?, is_returnable = ?, 
         is_cancelable = ?, hsn_code = ?, status = ?, updated_at = NOW()
     WHERE id = ? AND seller_id = 4`,
    [
      title, category_id, brand_id || null, type, short_description, description,
      indicator, minimum_order_quantity, is_returnable, is_cancelable, hsn_code, status || 'active',
      id
    ]
  );
  res.json({ success: true, message: 'Product updated successfully' });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  await query(
    'UPDATE products SET deleted_at = NOW() WHERE id = ? AND seller_id = 4',
    [id]
  );
  // Mark variants as deleted too
  await query(
    'UPDATE product_variants SET deleted_at = NOW() WHERE product_id = ?',
    [id]
  );
  res.json({ success: true, message: 'Product deleted successfully' });
});

const getProductFaqs = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const faqs = await query(
    'SELECT * FROM product_faqs WHERE product_id = ? ORDER BY id DESC',
    [id]
  );
  res.json({ success: true, data: faqs });
});

const addProductFaq = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { question, answer } = req.body;
  const result = await query(
    'INSERT INTO product_faqs (product_id, question, answer, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())',
    [id, question, answer]
  );
  res.json({ success: true, message: 'FAQ created successfully', id: result.insertId });
});

const updateProductFaq = asyncHandler(async (req, res) => {
  const { faqId } = req.params;
  const { question, answer } = req.body;
  await query(
    'UPDATE product_faqs SET question = ?, answer = ?, updated_at = NOW() WHERE id = ?',
    [question, answer, faqId]
  );
  res.json({ success: true, message: 'FAQ updated successfully' });
});

const deleteProductFaq = asyncHandler(async (req, res) => {
  const { faqId } = req.params;
  await query('DELETE FROM product_faqs WHERE id = ?', [faqId]);
  res.json({ success: true, message: 'FAQ deleted successfully' });
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProductStatus,
  updateProduct,
  deleteProduct,
  getProductFaqs,
  addProductFaq,
  updateProductFaq,
  deleteProductFaq
};
