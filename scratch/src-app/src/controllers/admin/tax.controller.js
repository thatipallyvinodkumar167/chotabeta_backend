const { pool } = require('../../config/Admin/database');

// ─── TAX RATES ────────────────────────────────────────────────────────────────

const getTaxRates = async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM tax_rates ORDER BY id ASC'
        );
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('getTaxRates error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch tax rates: ' + error.message });
    }
};

const createTaxRate = async (req, res) => {
    try {
        const { title, rate } = req.body;
        if (!title || rate === undefined || rate === null || rate === '') {
            return res.status(400).json({ success: false, message: 'Title and rate are required' });
        }
        const numRate = parseFloat(rate);
        if (isNaN(numRate)) {
            return res.status(400).json({ success: false, message: 'Rate must be a valid number' });
        }
        await pool.query(
            'INSERT INTO tax_rates (title, rate, created_at, updated_at) VALUES (?, ?, NOW(), NOW())',
            [title.trim(), numRate]
        );
        res.status(201).json({ success: true, message: 'Tax rate created successfully' });
    } catch (error) {
        console.error('createTaxRate error:', error);
        res.status(500).json({ success: false, message: 'Failed to create tax rate: ' + error.message });
    }
};

const updateTaxRate = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, rate } = req.body;
        if (!title || rate === undefined || rate === null || rate === '') {
            return res.status(400).json({ success: false, message: 'Title and rate are required' });
        }
        const numRate = parseFloat(rate);
        if (isNaN(numRate)) {
            return res.status(400).json({ success: false, message: 'Rate must be a valid number' });
        }
        const [existing] = await pool.query('SELECT id FROM tax_rates WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Tax rate not found' });
        }
        await pool.query(
            'UPDATE tax_rates SET title = ?, rate = ?, updated_at = NOW() WHERE id = ?',
            [title.trim(), numRate, id]
        );
        res.json({ success: true, message: 'Tax rate updated successfully' });
    } catch (error) {
        console.error('updateTaxRate error:', error);
        res.status(500).json({ success: false, message: 'Failed to update tax rate: ' + error.message });
    }
};

const deleteTaxRate = async (req, res) => {
    try {
        const { id } = req.params;
        const [existing] = await pool.query('SELECT id FROM tax_rates WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Tax rate not found' });
        }
        await pool.query('DELETE FROM tax_rates WHERE id = ?', [id]);
        res.json({ success: true, message: 'Tax rate deleted successfully' });
    } catch (error) {
        console.error('deleteTaxRate error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete tax rate: ' + error.message });
    }
};

// ─── TAX CLASSES ──────────────────────────────────────────────────────────────

const getTaxClasses = async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT 
                tc.id,
                tc.title,
                tc.created_at,
                tc.updated_at,
                GROUP_CONCAT(tr.title ORDER BY tr.id ASC SEPARATOR ', ') AS rates,
                GROUP_CONCAT(tr.id ORDER BY tr.id ASC SEPARATOR ',') AS rate_ids
            FROM tax_classes tc
            LEFT JOIN tax_class_tax_rate tctr ON tc.id = tctr.tax_class_id
            LEFT JOIN tax_rates tr ON tctr.tax_rate_id = tr.id
            WHERE tc.deleted_at IS NULL
            GROUP BY tc.id
            ORDER BY tc.id ASC
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('getTaxClasses error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch tax classes: ' + error.message });
    }
};

const createTaxClass = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const { title, rateIds } = req.body;
        if (!title) {
            return res.status(400).json({ success: false, message: 'Title is required' });
        }
        const [result] = await connection.query(
            'INSERT INTO tax_classes (title, created_at, updated_at) VALUES (?, NOW(), NOW())',
            [title.trim()]
        );
        const classId = result.insertId;

        if (Array.isArray(rateIds) && rateIds.length > 0) {
            for (const rateId of rateIds) {
                await connection.query(
                    'INSERT INTO tax_class_tax_rate (tax_class_id, tax_rate_id, created_at, updated_at) VALUES (?, ?, NOW(), NOW())',
                    [classId, rateId]
                );
            }
        }

        await connection.commit();
        res.status(201).json({ success: true, message: 'Tax class created successfully' });
    } catch (error) {
        await connection.rollback();
        console.error('createTaxClass error:', error);
        res.status(500).json({ success: false, message: 'Failed to create tax class: ' + error.message });
    } finally {
        connection.release();
    }
};

const updateTaxClass = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const { id } = req.params;
        const { title, rateIds } = req.body;
        if (!title) {
            return res.status(400).json({ success: false, message: 'Title is required' });
        }
        const [existing] = await connection.query(
            'SELECT id FROM tax_classes WHERE id = ? AND deleted_at IS NULL', [id]
        );
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Tax class not found' });
        }
        await connection.query(
            'UPDATE tax_classes SET title = ?, updated_at = NOW() WHERE id = ?',
            [title.trim(), id]
        );

        // Delete existing relations
        await connection.query('DELETE FROM tax_class_tax_rate WHERE tax_class_id = ?', [id]);

        // Insert new relations
        if (Array.isArray(rateIds) && rateIds.length > 0) {
            for (const rateId of rateIds) {
                await connection.query(
                    'INSERT INTO tax_class_tax_rate (tax_class_id, tax_rate_id, created_at, updated_at) VALUES (?, ?, NOW(), NOW())',
                    [id, rateId]
                );
            }
        }

        await connection.commit();
        res.json({ success: true, message: 'Tax class updated successfully' });
    } catch (error) {
        await connection.rollback();
        console.error('updateTaxClass error:', error);
        res.status(500).json({ success: false, message: 'Failed to update tax class: ' + error.message });
    } finally {
        connection.release();
    }
};

const deleteTaxClass = async (req, res) => {
    try {
        const { id } = req.params;
        const [existing] = await pool.query(
            'SELECT id FROM tax_classes WHERE id = ? AND deleted_at IS NULL', [id]
        );
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Tax class not found' });
        }
        // Soft delete
        await pool.query(
            'UPDATE tax_classes SET deleted_at = NOW() WHERE id = ?', [id]
        );
        res.json({ success: true, message: 'Tax class deleted successfully' });
    } catch (error) {
        console.error('deleteTaxClass error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete tax class: ' + error.message });
    }
};

module.exports = {
    getTaxRates,
    createTaxRate,
    updateTaxRate,
    deleteTaxRate,
    getTaxClasses,
    createTaxClass,
    updateTaxClass,
    deleteTaxClass,
};
