const { query } = require("../../config/seller/database");
const { asyncHandler } = require("../../utils/seller/async-handler");

const getStores = asyncHandler(async (req, res) => {
  const stores = await query(
    `SELECT s.*, 
            ml.id AS logo_id, ml.file_name AS logo_file_name,
            mb.id AS banner_id, mb.file_name AS banner_file_name
     FROM stores s
     LEFT JOIN media ml ON ml.model_type = 'App\\\\Models\\\\Store' AND ml.model_id = s.id AND ml.collection_name = 'store_logo'
     LEFT JOIN media mb ON mb.model_type = 'App\\\\Models\\\\Store' AND mb.model_id = s.id AND mb.collection_name = 'store_banner'
     WHERE s.seller_id = 4 AND s.deleted_at IS NULL`
  );

  const formattedStores = stores.map(store => {
    let logoUrl = 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=150&h=150&fit=crop';
    let bannerUrl = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&h=400&fit=crop';

    if (store.logo_id && store.logo_file_name) {
      logoUrl = `https://superadmin.chotabeta.com/storage/${store.logo_id}/${store.logo_file_name}`;
    }
    if (store.banner_id && store.banner_file_name) {
      bannerUrl = `https://superadmin.chotabeta.com/storage/${store.banner_id}/${store.banner_file_name}`;
    }

    return {
      ...store,
      logo: logoUrl,
      banner: bannerUrl
    };
  });

  res.json({
    success: true,
    data: formattedStores
  });
});

const getStoreById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const stores = await query(
    `SELECT s.*, 
            ml.id AS logo_id, ml.file_name AS logo_file_name,
            mb.id AS banner_id, mb.file_name AS banner_file_name
     FROM stores s
     LEFT JOIN media ml ON ml.model_type = 'App\\\\Models\\\\Store' AND ml.model_id = s.id AND ml.collection_name = 'store_logo'
     LEFT JOIN media mb ON mb.model_type = 'App\\\\Models\\\\Store' AND mb.model_id = s.id AND mb.collection_name = 'store_banner'
     WHERE s.id = ? AND s.seller_id = 4 AND s.deleted_at IS NULL`,
    [id]
  );

  if (stores.length === 0) {
    return res.status(404).json({ success: false, message: 'Store not found' });
  }

  const store = stores[0];
  let logoUrl = 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=150&h=150&fit=crop';
  let bannerUrl = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&h=400&fit=crop';

  if (store.logo_id && store.logo_file_name) {
    logoUrl = `https://superadmin.chotabeta.com/storage/${store.logo_id}/${store.logo_file_name}`;
  }
  if (store.banner_id && store.banner_file_name) {
    bannerUrl = `https://superadmin.chotabeta.com/storage/${store.banner_id}/${store.banner_file_name}`;
  }

  res.json({
    success: true,
    data: {
      ...store,
      logo: logoUrl,
      banner: bannerUrl
    }
  });
});

async function saveStoreMedia(storeId, files) {
  const crypto = require("crypto");
  if (files && files.logo && files.logo[0]) {
    const file = files.logo[0];
    const uuid = crypto.randomUUID();
    await query(
      "DELETE FROM media WHERE model_type = 'App\\\\Models\\\\Store' AND model_id = ? AND collection_name = 'store_logo'",
      [storeId]
    );
    await query(
      `INSERT INTO media (model_type, model_id, uuid, collection_name, name, file_name, mime_type, disk, conversions_disk, size, manipulations, custom_properties, generated_conversions, responsive_images, order_column, created_at, updated_at)
       VALUES ('App\\\\Models\\\\Store', ?, ?, 'store_logo', ?, ?, ?, 'public', 'public', ?, '[]', '[]', '[]', '[]', 1, NOW(), NOW())`,
      [storeId, uuid, file.originalname, file.filename, file.mimetype, file.size]
    );
  }
  if (files && files.banner && files.banner[0]) {
    const file = files.banner[0];
    const uuid = crypto.randomUUID();
    await query(
      "DELETE FROM media WHERE model_type = 'App\\\\Models\\\\Store' AND model_id = ? AND collection_name = 'store_banner'",
      [storeId]
    );
    await query(
      `INSERT INTO media (model_type, model_id, uuid, collection_name, name, file_name, mime_type, disk, conversions_disk, size, manipulations, custom_properties, generated_conversions, responsive_images, order_column, created_at, updated_at)
       VALUES ('App\\\\Models\\\\Store', ?, ?, 'store_banner', ?, ?, ?, 'public', 'public', ?, '[]', '[]', '[]', '[]', 2, NOW(), NOW())`,
      [storeId, uuid, file.originalname, file.filename, file.mimetype, file.size]
    );
  }
}

const createStore = asyncHandler(async (req, res) => {
  const {
    name, contact_email, contact_number, description, address, city, state, zipcode,
    tax_name, tax_number, bank_name, bank_branch_code, account_holder_name, account_number, routing_number, bank_account_type
  } = req.body;

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now();

  const result = await query(
    `INSERT INTO stores (
      seller_id, name, slug, contact_email, contact_number, description, address, city, state, zipcode, country, country_code,
      tax_name, tax_number, bank_name, bank_branch_code, account_holder_name, account_number, routing_number, bank_account_type,
      max_delivery_distance, order_preparation_time, verification_status, visibility_status, fulfillment_type, status, created_at, updated_at
    ) VALUES (
      4, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'India', 'IN',
      ?, ?, ?, ?, ?, ?, ?, ?,
      10, 15, 'approved', 'visible', 'hyperlocal', 'online', NOW(), NOW()
    )`,
    [
      name, slug, contact_email, contact_number, description || '', address, city, state, zipcode,
      tax_name || '', tax_number || '', bank_name || '', bank_branch_code || '', account_holder_name || '', account_number || '', routing_number || '', bank_account_type || 'savings'
    ]
  );
  
  const storeId = result.insertId;
  await saveStoreMedia(storeId, req.files);

  res.json({ success: true, message: 'Store created successfully', storeId });
});

const updateStore = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    name, contact_email, contact_number, description, address, city, state, zipcode,
    tax_name, tax_number, bank_name, bank_branch_code, account_holder_name, account_number, routing_number, bank_account_type
  } = req.body;

  await query(
    `UPDATE stores 
     SET name = ?, contact_email = ?, contact_number = ?, description = ?, address = ?, city = ?, state = ?, zipcode = ?,
         tax_name = ?, tax_number = ?, bank_name = ?, bank_branch_code = ?, account_holder_name = ?, account_number = ?, routing_number = ?, bank_account_type = ?,
         updated_at = NOW()
     WHERE id = ? AND seller_id = 4`,
    [
      name, contact_email, contact_number, description || '', address, city, state, zipcode,
      tax_name, tax_number, bank_name, bank_branch_code, account_holder_name, account_number, routing_number, bank_account_type,
      id
    ]
  );

  await saveStoreMedia(id, req.files);
  res.json({ success: true, message: 'Store updated successfully' });
});

const toggleStoreStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // online, offline
  await query(
    'UPDATE stores SET status = ?, updated_at = NOW() WHERE id = ? AND seller_id = 4',
    [status, id]
  );
  res.json({ success: true, message: 'Store status updated successfully' });
});

const updateStoreConfig = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    max_delivery_distance, order_preparation_time, timing, about_us,
    return_replacement_policy, refund_policy, terms_and_conditions, delivery_policy,
    description, promotional_text, metadata, status
  } = req.body;

  await query(
    `UPDATE stores 
     SET max_delivery_distance = ?, order_preparation_time = ?, timing = ?, about_us = ?,
         return_replacement_policy = ?, refund_policy = ?, terms_and_conditions = ?, delivery_policy = ?,
         description = ?, promotional_text = ?, metadata = ?, status = ?,
         updated_at = NOW()
     WHERE id = ? AND seller_id = 4`,
    [
      max_delivery_distance || 10, order_preparation_time || 15, timing || '', about_us || '',
      return_replacement_policy || '', refund_policy || '', terms_and_conditions || '', delivery_policy || '',
      description || '', promotional_text || '', metadata || '', status || 'online',
      id
    ]
  );
  res.json({ success: true, message: 'Store configuration updated successfully' });
});

const deleteStore = asyncHandler(async (req, res) => {
  const { id } = req.params;
  await query(
    `UPDATE stores 
     SET deleted_at = NOW()
     WHERE id = ? AND seller_id = 4`,
    [id]
  );
  res.json({ success: true, message: 'Store deleted successfully' });
});

const updateActiveStore = asyncHandler(async (req, res) => {
  const {
    name, contact_email, contact_number, description, address, city, state, zipcode,
    max_delivery_distance, order_preparation_time, latitude, longitude
  } = req.body;

  const stores = await query("SELECT id FROM stores WHERE seller_id = 4 AND deleted_at IS NULL LIMIT 1");
  if (stores.length === 0) {
    return res.status(404).json({ success: false, message: 'Store not found' });
  }
  const storeId = stores[0].id;

  await query(
    `UPDATE stores 
     SET name = COALESCE(?, name), 
         contact_email = COALESCE(?, contact_email), 
         contact_number = COALESCE(?, contact_number), 
         description = COALESCE(?, description), 
         address = COALESCE(?, address), 
         city = COALESCE(?, city), 
         state = COALESCE(?, state), 
         zipcode = COALESCE(?, zipcode),
         max_delivery_distance = COALESCE(?, max_delivery_distance),
         order_preparation_time = COALESCE(?, order_preparation_time),
         latitude = COALESCE(?, latitude),
         longitude = COALESCE(?, longitude),
         updated_at = NOW()
     WHERE id = ?`,
    [
      name, contact_email, contact_number, description, address, city, state, zipcode,
      max_delivery_distance, order_preparation_time, latitude, longitude, storeId
    ]
  );

  res.json({ success: true, message: 'Store configuration updated successfully' });
});

const index = asyncHandler(async (req, res) => {
  const stores = await query(
    `SELECT s.*, 
            ml.id AS logo_id, ml.file_name AS logo_file_name,
            mb.id AS banner_id, mb.file_name AS banner_file_name
     FROM stores s
     LEFT JOIN media ml ON ml.model_type = 'App\\\\Models\\\\Store' AND ml.model_id = s.id AND ml.collection_name = 'store_logo'
     LEFT JOIN media mb ON mb.model_type = 'App\\\\Models\\\\Store' AND mb.model_id = s.id AND mb.collection_name = 'store_banner'
     WHERE s.seller_id = 4 AND s.deleted_at IS NULL LIMIT 1`
  );

  if (stores.length === 0) {
    return res.status(404).json({ success: false, message: 'Store not found' });
  }

  const store = stores[0];
  let logoUrl = 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=150&h=150&fit=crop';
  let bannerUrl = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&h=400&fit=crop';

  if (store.logo_id && store.logo_file_name) {
    logoUrl = `https://superadmin.chotabeta.com/storage/${store.logo_id}/${store.logo_file_name}`;
  }
  if (store.banner_id && store.banner_file_name) {
    bannerUrl = `https://superadmin.chotabeta.com/storage/${store.banner_id}/${store.banner_file_name}`;
  }

  res.json({
    success: true,
    data: {
      ...store,
      logo: logoUrl,
      banner: bannerUrl
    }
  });
});

module.exports = {
  getStores,
  getStoreById,
  createStore,
  updateStore,
  toggleStoreStatus,
  updateStoreConfig,
  deleteStore,
  updateActiveStore,
  index,
  storeConfiguration: updateActiveStore
};
