const crypto = require("crypto");
const { pool, query } = require("../../config/seller/database");
const { asyncHandler } = require("../../utils/seller/async-handler");


const getCategories = asyncHandler(async (req, res) => {
  const categories = await query(
    `SELECT c.*, p.title AS parent_title, m.id AS media_id, m.file_name AS media_file_name
     FROM categories c
     LEFT JOIN categories p ON c.parent_id = p.id
     LEFT JOIN media m ON m.model_type = 'App\\\\Models\\\\Category' 
                      AND m.model_id = c.id 
                      AND m.collection_name = 'image'
     WHERE c.deleted_at IS NULL
     ORDER BY c.title ASC`
  );

  const formatted = categories.map(cat => {
    let imageUrl = 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=80&h=80&fit=crop';
    if (cat.media_id && cat.media_file_name) {
      imageUrl = `https://superadmin.chotabeta.com/storage/${cat.media_id}/${cat.media_file_name}`;
    }
    return {
      ...cat,
      image: imageUrl
    };
  });

  res.json({ success: true, data: formatted });
});

const createCategory = asyncHandler(async (req, res) => {
  const { title, parent_id, commission, status, description } = req.body;
  
  if (!title) {
    return res.status(400).json({ success: false, message: "Title is required" });
  }

  const uuid = crypto.randomUUID();
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const result = await query(
    `INSERT INTO categories (uuid, parent_id, title, slug, description, status, commission, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
    [
      uuid,
      parent_id ? parseInt(parent_id) : null,
      title,
      slug,
      description || "",
      status || "active",
      commission ? parseFloat(commission) : 0.00
    ]
  );

  res.json({ success: true, message: "Category created successfully", id: result.insertId });
});

const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, parent_id, commission, status, description } = req.body;

  if (!title) {
    return res.status(400).json({ success: false, message: "Title is required" });
  }

  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  await query(
    `UPDATE categories 
     SET parent_id = ?, title = ?, slug = ?, description = ?, status = ?, commission = ?, updated_at = NOW()
     WHERE id = ?`,
    [
      parent_id ? parseInt(parent_id) : null,
      title,
      slug,
      description || "",
      status || "active",
      commission ? parseFloat(commission) : 0.00,
      id
    ]
  );

  res.json({ success: true, message: "Category updated successfully" });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;

  await query(
    `UPDATE categories SET deleted_at = NOW(), updated_at = NOW() WHERE id = ?`,
    [id]
  );

  res.json({ success: true, message: "Category deleted successfully" });
});

const getBrands = asyncHandler(async (req, res) => {
  const brands = await query(
    `SELECT b.*, m.id AS media_id, m.file_name AS media_file_name
     FROM brands b
     LEFT JOIN media m ON m.model_type = 'App\\\\Models\\\\Brand' 
                      AND m.model_id = b.id 
                      AND m.collection_name = 'brand'
     ORDER BY b.title ASC`
  );

  const formatted = brands.map(brand => {
    let imageUrl = 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Coca-Cola_logo.svg/200px-Coca-Cola_logo.svg.png';
    if (brand.media_id && brand.media_file_name) {
      imageUrl = `https://superadmin.chotabeta.com/storage/${brand.media_id}/${brand.media_file_name}`;
    }
    return {
      ...brand,
      image: imageUrl
    };
  });

  res.json({ success: true, data: formatted });
});

const getAttributes = asyncHandler(async (req, res) => {
  const attributes = await query(
    'SELECT * FROM global_product_attributes WHERE deleted_at IS NULL ORDER BY id DESC'
  );

  for (let attr of attributes) {
    const values = await query(
      'SELECT * FROM global_product_attribute_values WHERE global_attribute_id = ? ORDER BY id ASC',
      [attr.id]
    );
    attr.values = values;
  }

  res.json({ success: true, data: attributes });
});

async function generateUniqueSlug(title, currentId = null, connection = null) {
  let slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  if (!slug) slug = 'attr';
  
  let uniqueSlug = slug;
  let counter = 1;
  
  while (true) {
    let rows;
    if (connection) {
      const [r] = await connection.query(
        'SELECT id FROM global_product_attributes WHERE slug = ?' + (currentId ? ' AND id != ?' : ''),
        currentId ? [uniqueSlug, currentId] : [uniqueSlug]
      );
      rows = r;
    } else {
      rows = await query(
        'SELECT id FROM global_product_attributes WHERE slug = ?' + (currentId ? ' AND id != ?' : ''),
        currentId ? [uniqueSlug, currentId] : [uniqueSlug]
      );
    }
    
    if (rows.length === 0) {
      break;
    }
    uniqueSlug = `${slug}-${counter}`;
    counter++;
  }
  return uniqueSlug;
}

const createAttribute = asyncHandler(async (req, res) => {
  const { title, label, swatche_type, values } = req.body;
  const slug = await generateUniqueSlug(title);

  const result = await query(
    'INSERT INTO global_product_attributes (seller_id, title, slug, label, swatche_type, created_at, updated_at) VALUES (4, ?, ?, ?, ?, NOW(), NOW())',
    [title, slug, label || title, swatche_type || 'text']
  );
  const attrId = result.insertId;

  if (values && values.length > 0) {
    for (let val of values) {
      await query(
        'INSERT INTO global_product_attribute_values (global_attribute_id, title, swatche_value, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())',
        [attrId, val.title, val.swatche_value || '']
      );
    }
  }

  res.json({ success: true, message: 'Attribute created successfully', id: attrId });
});

const deleteAttribute = asyncHandler(async (req, res) => {
  const { id } = req.params;
  await query(
    'UPDATE global_product_attributes SET deleted_at = NOW() WHERE id = ?',
    [id]
  );
  res.json({ success: true, message: 'Attribute deleted successfully' });
});

const updateAttribute = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, label, swatche_type, values } = req.body;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const slug = await generateUniqueSlug(title, id, connection);

    // 1. Update the main attribute record
    await connection.query(
      'UPDATE global_product_attributes SET title = ?, slug = ?, label = ?, swatche_type = ?, updated_at = NOW() WHERE id = ?',
      [title, slug, label || title, swatche_type || 'text', id]
    );

    // 2. Fetch existing values for this attribute
    const [existingValues] = await connection.query(
      'SELECT * FROM global_product_attribute_values WHERE global_attribute_id = ?',
      [id]
    );
    const existingIds = existingValues.map(v => v.id);

    const incomingIds = [];

    // 3. Insert or update incoming values
    if (values && values.length > 0) {
      for (let val of values) {
        if (val.id && existingIds.includes(parseInt(val.id))) {
          const valId = parseInt(val.id);
          incomingIds.push(valId);
          await connection.query(
            'UPDATE global_product_attribute_values SET title = ?, swatche_value = ?, updated_at = NOW() WHERE id = ?',
            [val.title, val.swatche_value || '', valId]
          );
        } else {
          await connection.query(
            'INSERT INTO global_product_attribute_values (global_attribute_id, title, swatche_value, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())',
            [id, val.title, val.swatche_value || '']
          );
        }
      }
    }

    // 4. Delete values that were removed
    const toDeleteIds = existingIds.filter(eid => !incomingIds.includes(eid));
    for (let deleteId of toDeleteIds) {
      try {
        await connection.query(
          'DELETE FROM global_product_attribute_values WHERE id = ?',
          [deleteId]
        );
      } catch (dbErr) {
        if (dbErr.code === 'ER_ROW_IS_REFERENCED_2' || dbErr.code === 'ER_ROW_IS_REFERENCED') {
          const deletedVal = existingValues.find(v => v.id === deleteId);
          const valName = deletedVal ? deletedVal.title : deleteId;
          throw new Error(`Cannot delete value "${valName}" because it is currently assigned to product variants.`);
        } else {
          throw dbErr;
        }
      }
    }

    await connection.commit();
    res.json({ success: true, message: 'Attribute updated successfully' });

  } catch (error) {
    await connection.rollback();
    res.status(400).json({ success: false, message: error.message || 'Failed to update attribute' });
  } finally {
    connection.release();
  }
});

const getTaxRates = asyncHandler(async (req, res) => {
  const rates = await query('SELECT * FROM tax_rates ORDER BY id DESC');
  res.json({ success: true, data: rates });
});

const getSubscriptionPlans = asyncHandler(async (req, res) => {
  const plans = await query('SELECT * FROM subscription_plans WHERE status = 1');
  res.json({ success: true, data: plans });
});

const getActiveSubscription = asyncHandler(async (req, res) => {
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

const getSubscriptionHistory = asyncHandler(async (req, res) => {
  const history = await query(
    `SELECT ss.*, sp.name as plan_name
     FROM seller_subscriptions ss
     JOIN subscription_plans sp ON ss.plan_id = sp.id
     WHERE ss.seller_id = 4
     ORDER BY ss.created_at DESC`
  );
  res.json({ success: true, data: history });
});

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getBrands,
  getAttributes,
  createAttribute,
  updateAttribute,
  deleteAttribute,
  getTaxRates,
  getSubscriptionPlans,
  getActiveSubscription,
  getSubscriptionHistory
};
