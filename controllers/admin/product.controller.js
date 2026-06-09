const { pool } = require('../../config/Admin/database');

// GET /api/products
const getProducts = async (req, res) => {
    try {
        // Attempt query with category and brand joins
        const [rows] = await pool.query(`
            SELECT 
                p.*,
                c.title AS categoryName,
                b.title AS brandName,
                m.id AS mediaId,
                m.file_name AS productImage,
                m.disk AS productDisk
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            LEFT JOIN brands b ON p.brand_id = b.id
            LEFT JOIN (
              SELECT model_id, MIN(id) as first_media_id 
              FROM media 
              WHERE model_type = 'App\\\\Models\\\\Product' 
              GROUP BY model_id
            ) m_ref ON p.id = m_ref.model_id
            LEFT JOIN media m ON m.id = m_ref.first_media_id
            ORDER BY p.id DESC
        `);

        // Map database records to camelCase properties for frontend rendering
        const mappedRows = rows.map(item => {
            const title = item.name || item.title || item.product_name || 'Unnamed Product';
            const category = item.categoryName || item.category_name || item.category || 'N/A';
            const brand = item.brandName || item.brand_name || item.brand || '';

            let featured = 'No';
            if (item.is_featured === 1 || item.is_featured === true || item.featured === 1 || item.featured === 'Yes' || String(item.featured).toLowerCase() === 'yes') {
                featured = 'Yes';
            }

            const approvalStatus = item.verification_status || item.approval_status || item.status || 'Verification Status';

            let image = 'https://via.placeholder.com/150?text=Product';
            if (item.mediaId && item.productImage) {
                image = item.productDisk === 'local_uploads'
                    ? `${req.protocol}://${req.get('host')}/uploads/products/${item.productImage}`
                    : `https://superadmin.chotabeta.com/storage/${item.mediaId}/${item.productImage}`;
            } else if (item.image) {
                image = item.image;
            } else if (item.thumbnail) {
                image = item.thumbnail;
            } else if (item.images) {
                try {
                    const parsed = JSON.parse(item.images);
                    if (Array.isArray(parsed) && parsed.length > 0) {
                        image = parsed[0];
                    } else if (typeof parsed === 'string') {
                        image = parsed;
                    }
                } catch {
                    if (typeof item.images === 'string') {
                        image = item.images;
                    }
                }
            }

            if (image && !image.startsWith('http') && !image.startsWith('data:')) {
                image = `http://localhost:5000${image.startsWith('/') ? '' : '/'}${image}`;
            }

            return {
                id: item.id,
                title: title,
                category: category,
                brand: brand,
                featured: featured,
                type: item.type || 'Product Type',
                status: item.status || 'ACTIVE',
                approvalStatus: approvalStatus,
                createdAt: item.created_at || item.createdAt || new Date().toISOString(),
                image: image
            };
        });

        res.json({
            success: true,
            data: mappedRows
        });
    } catch (error) {
        console.error('Error fetching products with joins:', error);

        // Robust Fallback: Run raw SELECT * FROM products as requested by user
        try {
            console.log('Falling back to raw SELECT * FROM products...');
            const [simpleRows] = await pool.query("SELECT * FROM products ORDER BY id DESC");

            const mappedRows = simpleRows.map(item => {
                const title = item.name || item.title || item.product_name || 'Unnamed Product';
                const approvalStatus = item.verification_status || item.approval_status || item.status || 'Verification Status';

                let image = 'https://via.placeholder.com/150?text=Product';
                if (item.image) image = item.image;
                else if (item.thumbnail) image = item.thumbnail;

                if (image && !image.startsWith('http') && !image.startsWith('data:')) {
                    image = `http://localhost:5000${image.startsWith('/') ? '' : '/'}${image}`;
                }

                return {
                    id: item.id,
                    title: title,
                    category: item.category_id ? `Category ${item.category_id}` : 'N/A',
                    brand: item.brand_id ? `Brand ${item.brand_id}` : 'N/A',
                    featured: item.is_featured ? 'Yes' : 'No',
                    type: item.type || 'Product Type',
                    status: item.status || 'ACTIVE',
                    approvalStatus: approvalStatus,
                    createdAt: item.created_at || item.createdAt || new Date().toISOString(),
                    image: image
                };
            });

            res.json({
                success: true,
                data: mappedRows
            });
        } catch (fallbackErr) {
            console.error('Fallback products query failed:', fallbackErr);
            res.status(500).json({ success: false, message: 'Failed to fetch products: ' + fallbackErr.message });
        }
    }
};
const updateProductStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const status = req.body.status || req.body.approvalStatus || req.body.verification_status || req.body.verificationStatus;

        if (!status) {
            return res.status(400).json({ success: false, message: 'Status is required' });
        }

        // Map status input to database enum: 'pending_verification', 'rejected', 'approved'
        let mappedStatus = 'approved';
        const lowerStatus = String(status).toLowerCase();
        if (lowerStatus === 'pending' || lowerStatus === 'pending_verification') {
            mappedStatus = 'pending_verification';
        } else if (lowerStatus === 'rejected') {
            mappedStatus = 'rejected';
        }

        const queryStr = `
            UPDATE products 
            SET verification_status = ?, updated_at = NOW() 
            WHERE id = ?
        `;

        await pool.query(queryStr, [mappedStatus, id]);

        res.json({
            success: true,
            message: 'Product verification status updated successfully'
        });
    } catch (error) {
        console.error('Error updating product status:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update product status: ' + error.message
        });
    }
};

const createProduct = async (req, res) => {
    try {
        const { title, name, category_id, brand_id, type, status, price, qty, is_featured } = req.body;
        const productName = name || title || 'Unnamed Product';
        const [result] = await pool.query(
            'INSERT INTO products (name, category_id, brand_id, type, status, price, qty, is_featured, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())',
            [productName, category_id || null, brand_id || null, type || 'simple', status || 'ACTIVE', price || 0, qty || 0, is_featured ? 1 : 0]
        );
        res.status(201).json({ success: true, message: 'Product created successfully', productId: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, name, category_id, brand_id, type, status, price, qty, is_featured } = req.body;
        const productName = name || title;

        const [existing] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        const p = existing[0];
        const nameToSet = productName !== undefined ? productName : p.name;
        const catToSet = category_id !== undefined ? category_id : p.category_id;
        const brandToSet = brand_id !== undefined ? brand_id : p.brand_id;
        const typeToSet = type !== undefined ? type : p.type;
        const statusToSet = status !== undefined ? status : p.status;
        const priceToSet = price !== undefined ? price : p.price;
        const qtyToSet = qty !== undefined ? qty : p.qty;
        const featToSet = is_featured !== undefined ? (is_featured ? 1 : 0) : p.is_featured;

        await pool.query(
            'UPDATE products SET name = ?, category_id = ?, brand_id = ?, type = ?, status = ?, price = ?, qty = ?, is_featured = ?, updated_at = NOW() WHERE id = ?',
            [nameToSet, catToSet, brandToSet, typeToSet, statusToSet, priceToSet, qtyToSet, featToSet, id]
        );
        res.json({ success: true, message: 'Product updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const [existing] = await pool.query('SELECT id FROM products WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        await pool.query('DELETE FROM products WHERE id = ?', [id]);
        res.json({ success: true, message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const getProductApprovals = async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM products WHERE verification_status = 'pending_verification' OR verification_status IS NULL ORDER BY id DESC");
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const approveProduct = async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query("UPDATE products SET verification_status = 'approved', status = 'ACTIVE', updated_at = NOW() WHERE id = ?", [id]);
        res.json({ success: true, message: 'Product approved successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const rejectProduct = async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query("UPDATE products SET verification_status = 'rejected', status = 'INACTIVE', updated_at = NOW() WHERE id = ?", [id]);
        res.json({ success: true, message: 'Product rejected successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const getProductConditions = async (req, res) => {
    res.json({
        success: true,
        data: [
            { id: 1, name: "New" },
            { id: 2, name: "Refurbished" },
            { id: 3, name: "Used - Like New" },
            { id: 4, name: "Used - Good" }
        ]
    });
};

const uploadProductImage = async (req, res) => {
    try {
        if (!req.file && (!req.files || Object.keys(req.files).length === 0)) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }
        const file = req.file || req.files.image[0] || Object.values(req.files)[0][0];
        const fileName = file.filename;
        const relativePath = `/uploads/products/${fileName}`;
        
        const [result] = await pool.query(
            "INSERT INTO media (model_type, model_id, collection_name, file_name, disk, size, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())",
            ["App\\Models\\Product", 0, "images", fileName, "local_uploads", file.size || 0]
        );

        res.status(201).json({
            success: true,
            message: 'Image uploaded successfully',
            data: {
                id: result.insertId,
                url: relativePath,
                fileName: fileName
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const deleteProductImage = async (req, res) => {
    try {
        const { id } = req.params;
        const fs = require('fs');
        const path = require('path');
        const [media] = await pool.query('SELECT * FROM media WHERE id = ?', [id]);
        if (media.length === 0) {
            return res.status(404).json({ success: false, message: 'Image not found' });
        }
        const fileName = media[0].file_name;
        await pool.query('DELETE FROM media WHERE id = ?', [id]);
        
        const filePath = path.join(__dirname, '../../../uploads/products', fileName);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        
        res.json({ success: true, message: 'Image deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getProducts,
    updateProductStatus,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductApprovals,
    approveProduct,
    rejectProduct,
    getProductConditions,
    uploadProductImage,
    deleteProductImage
};
