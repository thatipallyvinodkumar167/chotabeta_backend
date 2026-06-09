const { pool } = require('../../config/Admin/database');

const getCustomers = async (req, res) => {
    try {
        const [schema] = await pool.query('DESCRIBE users');
        console.log('USERS TABLE SCHEMA:', schema.map(c => c.Field));
        // Query to fetch users who are customers (usually access_panel = 0 or specific role)
        // For now, fetching all users from users table as per user request
        const [rows] = await pool.query(`
            SELECT u.*, u.created_at AS created_at, COALESCE(w.balance, 0) as balance
            FROM users u
            LEFT JOIN wallets w ON u.id = w.user_id
            ORDER BY u.id DESC
        `);
        console.log(`FETCHED ${rows.length} CUSTOMERS`);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Error fetching customers:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch customers: ' + error.message });
    }
};

const exportCustomers = async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT u.id, u.name, u.email, u.mobile, u.status, u.created_at, COALESCE(w.balance, 0) as balance
            FROM users u
            LEFT JOIN wallets w ON u.id = w.user_id
            ORDER BY u.id DESC
        `);
        let csv = "ID,Name,Email,Mobile,Status,Created At,Balance\n";
        for (const row of rows) {
            csv += `"${row.id}","${row.name || ''}","${row.email || ''}","${row.mobile || ''}","${row.status || ''}","${row.created_at || ''}","${row.balance}"\n`;
        }
        res.setHeader("Content-Type", "text/csv");
        res.setHeader("Content-Disposition", "attachment; filename=customers.csv");
        res.status(200).send(csv);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getCustomers,
    exportCustomers
};
