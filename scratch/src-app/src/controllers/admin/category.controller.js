const { pool } = require('../../config/Admin/database');

function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

function generateSlug(title) {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
}

const getCategories = async (req, res) => {
    try {
        const [rows] = await pool.query(`SELECT * FROM categories ORDER BY id DESC`);
        
        // Fetch all media files for Category models to backfill images
        const [mediaRows] = await pool.query(
            "SELECT * FROM media WHERE model_type = ?",
            ["App\\Models\\Category"]
        );

        // Map media by model_id and collection_name
        const mediaMap = {};
        mediaRows.forEach(m => {
            if (!mediaMap[m.model_id]) {
                mediaMap[m.model_id] = {};
            }
            mediaMap[m.model_id][m.collection_name] = m;
        });

        // Inject media urls into category metadata dynamically
        const data = rows.map(c => {
            let metadata = {};
            try {
                metadata = c.metadata ? (typeof c.metadata === 'string' ? JSON.parse(c.metadata) : c.metadata) : {};
            } catch (e) {}

            const categoryMedia = mediaMap[c.id];
            if (categoryMedia) {
                if (!metadata.image && categoryMedia['image']) {
                    const m = categoryMedia['image'];
                    metadata.image = m.disk === 'local_uploads'
                        ? `${req.protocol}://${req.get('host')}/uploads/categories/${m.file_name}`
                        : `https://superadmin.chotabeta.com/storage/${m.id}/${m.file_name}`;
                }
                if (!metadata.banner && categoryMedia['banner']) {
                    const m = categoryMedia['banner'];
                    metadata.banner = m.disk === 'local_uploads'
                        ? `${req.protocol}://${req.get('host')}/uploads/categories/${m.file_name}`
                        : `https://superadmin.chotabeta.com/storage/${m.id}/${m.file_name}`;
                }
                if (!metadata.icon && (categoryMedia['category_icon'] || categoryMedia['icon'])) {
                    const m = categoryMedia['category_icon'] || categoryMedia['icon'];
                    metadata.icon = m.disk === 'local_uploads'
                        ? `${req.protocol}://${req.get('host')}/uploads/categories/${m.file_name}`
                        : `https://superadmin.chotabeta.com/storage/${m.id}/${m.file_name}`;
                }
                if (!metadata.activeIcon && (categoryMedia['category_active_icon'] || categoryMedia['activeIcon'])) {
                    const m = categoryMedia['category_active_icon'] || categoryMedia['activeIcon'];
                    metadata.activeIcon = m.disk === 'local_uploads'
                        ? `${req.protocol}://${req.get('host')}/uploads/categories/${m.file_name}`
                        : `https://superadmin.chotabeta.com/storage/${m.id}/${m.file_name}`;
                }
            }

            return {
                ...c,
                metadata: JSON.stringify(metadata)
            };
        });

        res.json({ success: true, data });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Server error: ' + error.message });
    }
};

const createCategory = async (req, res) => {
    try {
        const { title, description, parent_id, commission, status, requires_approval, backgroundType, backgroundColor, fontColor } = req.body;
        const metadata = { backgroundType, backgroundColor, fontColor };
        
        if (req.files) {
            if (req.files.image) metadata.image = '/uploads/categories/' + req.files.image[0].filename;
            if (req.files.banner) metadata.banner = '/uploads/categories/' + req.files.banner[0].filename;
            if (req.files.icon) metadata.icon = '/uploads/categories/' + req.files.icon[0].filename;
            if (req.files.activeIcon) metadata.activeIcon = '/uploads/categories/' + req.files.activeIcon[0].filename;
        }

        const uuid = generateUUID();
        const slug = generateSlug(title || 'category');

        const query = `
            INSERT INTO categories (uuid, parent_id, title, slug, description, status, requires_approval, commission, metadata, created_at, updated_at) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        `;

        const pId = parent_id ? parseInt(parent_id) : null;
        const comm = commission ? parseFloat(commission) : 0;
        const stat = status === 'active' ? 'active' : 'inactive';
        const reqApp = requires_approval === '1' || requires_approval === 'true' ? 1 : 0;

        await pool.query(query, [uuid, pId, title, slug, description, stat, reqApp, comm, JSON.stringify(metadata)]);
        
        res.status(201).json({ success: true, message: 'Category created successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to create category: ' + error.message });
    }
};

const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, parent_id, commission, status, requires_approval, backgroundType, backgroundColor, fontColor } = req.body;
        
        const [existing] = await pool.query('SELECT metadata FROM categories WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }
        
        let metadata = {};
        try {
            metadata = existing[0].metadata ? JSON.parse(existing[0].metadata) : {};
        } catch (e) {}

        if (backgroundType) metadata.backgroundType = backgroundType;
        if (backgroundColor) metadata.backgroundColor = backgroundColor;
        if (fontColor) metadata.fontColor = fontColor;

        if (req.files) {
            if (req.files.image) metadata.image = '/uploads/categories/' + req.files.image[0].filename;
            if (req.files.banner) metadata.banner = '/uploads/categories/' + req.files.banner[0].filename;
            if (req.files.icon) metadata.icon = '/uploads/categories/' + req.files.icon[0].filename;
            if (req.files.activeIcon) metadata.activeIcon = '/uploads/categories/' + req.files.activeIcon[0].filename;
        }

        // Handle image removals
        if (req.body.remove_image) delete metadata.image;
        if (req.body.remove_banner) delete metadata.banner;
        if (req.body.remove_icon) delete metadata.icon;
        if (req.body.remove_activeIcon) delete metadata.activeIcon;

        const slug = generateSlug(title || 'category');
        const pId = parent_id ? parseInt(parent_id) : null;
        const comm = commission ? parseFloat(commission) : 0;
        const stat = status === 'active' ? 'active' : 'inactive';
        const reqApp = requires_approval === '1' || requires_approval === 'true' ? 1 : 0;

        const query = `
            UPDATE categories 
            SET parent_id = ?, title = ?, slug = ?, description = ?, status = ?, requires_approval = ?, commission = ?, metadata = ?, updated_at = NOW() 
            WHERE id = ?
        `;

        await pool.query(query, [pId, title, slug, description, stat, reqApp, comm, JSON.stringify(metadata), id]);
        
        res.json({ success: true, message: 'Category updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to update category: ' + error.message });
    }
};

const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM categories WHERE id = ?', [id]);
        res.json({ success: true, message: 'Category deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to delete category: ' + error.message });
    }
};

const saveHomeCategoriesOrder = async (req, res) => {
    try {
        const { categoryIds } = req.body;
        if (!Array.isArray(categoryIds)) {
            return res.status(400).json({ success: false, message: 'categoryIds array is required' });
        }

        // Reset all home categories
        await pool.query('UPDATE categories SET is_home_category = 0, sort_order = 9999');

        // Update home categories and their sort order
        for (let i = 0; i < categoryIds.length; i++) {
            const id = categoryIds[i];
            await pool.query('UPDATE categories SET is_home_category = 1, sort_order = ? WHERE id = ?', [i, id]);
        }

        res.json({ success: true, message: 'Home categories order saved successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to save categories order: ' + error.message });
    }
};

const bulkUploadCategories = async (req, res) => {
    const fs = require('fs');
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Please upload a file' });
        }

        // Strip UTF-8 BOM if present
        const fileContent = fs.readFileSync(req.file.path, 'utf8').replace(/^\uFEFF/, '');
        const lines = fileContent.split(/\r?\n/);
        if (lines.length < 2) {
            return res.status(400).json({ success: false, message: 'CSV file is empty or has no data rows' });
        }

        // Clean headers (remove surrounding quotes and lowercase)
        const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, '').toLowerCase());
        const categoriesToInsert = [];

        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            
            // Basic CSV row parsing
            const values = [];
            let current = '';
            let inQuotes = false;
            for (let j = 0; j < line.length; j++) {
                const char = line[j];
                if (char === '"') {
                    inQuotes = !inQuotes;
                } else if (char === ',' && !inQuotes) {
                    values.push(current.trim().replace(/^["']|["']$/g, ''));
                    current = '';
                } else {
                    current += char;
                }
            }
            values.push(current.trim().replace(/^["']|["']$/g, ''));

            const row = {};
            headers.forEach((header, idx) => {
                row[header] = values[idx] || '';
            });

            if (!row.title) continue;

            // Safe parsing of commission
            const parsedCommission = parseFloat(row.commission);
            const commissionVal = isNaN(parsedCommission) ? 0 : parsedCommission;

            // Normalize background type (must be lowercase 'image' or 'color')
            let bgType = (row.background_type || 'color').trim().toLowerCase();
            if (!['image', 'color'].includes(bgType)) {
                bgType = 'color';
            }

            // Normalize status (must be lowercase 'active' or 'inactive')
            let stat = (row.status || 'active').trim().toLowerCase();
            if (!['active', 'inactive'].includes(stat)) {
                stat = 'active';
            }

            categoriesToInsert.push({
                title: row.title,
                parent_id: row.parent_id ? parseInt(row.parent_id) : null,
                parent_title: row.parent_title || '',
                description: row.description || '',
                status: stat,
                requires_approval: row.requires_approval === '1' || row.requires_approval === 'true' ? 1 : 0,
                commission: commissionVal,
                background_type: bgType,
                background_color: row.background_color || '#000000',
                font_color: row.font_color || '#000000',
            });
        }

        // Pass 1: Insert or Update all categories (with parent_id = null first to prevent constraint violations)
        console.log("Starting Pass 1 for categories bulk upload...");
        for (const cat of categoriesToInsert) {
            const slug = cat.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            const metadata = JSON.stringify({
                backgroundType: cat.background_type,
                backgroundColor: cat.background_color,
                fontColor: cat.font_color,
                image: null,
                banner: null,
                icon: null,
                activeIcon: null
            });

            console.log(`Pass 1: Processing slug "${slug}", title "${cat.title}"`);
            const [existing] = await pool.query('SELECT id FROM categories WHERE slug = ?', [slug]);
            if (existing.length > 0) {
                console.log(`Pass 1: Category "${slug}" exists with ID ${existing[0].id}. Updating...`);
                // Update existing category (excluding parent_id for now)
                await pool.query(
                    `UPDATE categories SET 
                     title = ?, 
                     description = ?, 
                     status = ?, 
                     requires_approval = ?, 
                     commission = ?, 
                     background_type = ?, 
                     background_color = ?, 
                     font_color = ?, 
                     metadata = ?, 
                     updated_at = NOW() 
                     WHERE id = ?`,
                    [cat.title, cat.description, cat.status, cat.requires_approval, cat.commission, cat.background_type, cat.background_color, cat.font_color, metadata, existing[0].id]
                );
            } else {
                console.log(`Pass 1: Category "${slug}" does not exist. Inserting with parent_id = NULL...`);
                // Insert new category with parent_id = null initially
                const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
                    var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
                    return v.toString(16);
                });
                await pool.query(
                    `INSERT INTO categories 
                     (uuid, parent_id, title, slug, description, status, requires_approval, commission, background_type, background_color, font_color, metadata, created_at, updated_at) 
                     VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
                    [uuid, cat.title, slug, cat.description, cat.status, cat.requires_approval, cat.commission, cat.background_type, cat.background_color, cat.font_color, metadata]
                );
            }
        }

        // Pass 2: Resolve and update parent_id relations
        console.log("Starting Pass 2 for categories bulk upload...");
        for (const cat of categoriesToInsert) {
            const slug = cat.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            let resolvedParentId = null;

            console.log(`Pass 2: Processing parent for slug "${slug}". parent_id: ${cat.parent_id}, parent_title: "${cat.parent_title}"`);
            if (cat.parent_id) {
                // Verify parent_id exists in categories
                const [parentRows] = await pool.query('SELECT id FROM categories WHERE id = ?', [cat.parent_id]);
                if (parentRows.length > 0) {
                    resolvedParentId = cat.parent_id;
                    console.log(`Pass 2: Found parent category by ID ${cat.parent_id}`);
                } else {
                    console.log(`Pass 2: Parent ID ${cat.parent_id} not found in DB`);
                }
            } else if (cat.parent_title) {
                // Resolve by parent_title
                const [parentRows] = await pool.query('SELECT id FROM categories WHERE title = ?', [cat.parent_title.trim()]);
                if (parentRows.length > 0) {
                    resolvedParentId = parentRows[0].id;
                    console.log(`Pass 2: Found parent category by title "${cat.parent_title}" -> ID ${resolvedParentId}`);
                } else {
                    console.log(`Pass 2: Parent title "${cat.parent_title}" not found in DB`);
                }
            }

            // Update parent_id (can be null if not found/provided)
            console.log(`Pass 2: Updating category "${slug}" with parent_id = ${resolvedParentId}`);
            await pool.query(
                'UPDATE categories SET parent_id = ?, updated_at = NOW() WHERE slug = ?',
                [resolvedParentId, slug]
            );
        }

        try {
            fs.unlinkSync(req.file.path);
        } catch(e) {}

        res.json({ success: true, message: `Successfully imported ${categoriesToInsert.length} categories` });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Failed to import categories: ' + error.message });
    }
};

module.exports = {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    saveHomeCategoriesOrder,
    bulkUploadCategories
};
