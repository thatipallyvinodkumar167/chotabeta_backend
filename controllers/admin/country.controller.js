const { pool } = require("../../config/Admin/database");

const getCountries = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM countries ORDER BY name ASC');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const createCountry = async (req, res) => {
    try {
        const { name, code, currency_code, phone_code } = req.body;
        if (!name || !code) {
            return res.status(400).json({ success: false, message: 'Name and Code are required' });
        }
        const [result] = await pool.query(
            'INSERT INTO countries (name, code, currency_code, phone_code, created_at, updated_at) VALUES (?, ?, ?, ?, NOW(), NOW())',
            [name, code, currency_code || '', phone_code || '']
        );
        res.status(201).json({ success: true, message: 'Country registered successfully', id: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getCountries,
    createCountry
};
