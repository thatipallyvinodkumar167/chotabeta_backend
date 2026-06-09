const { pool } = require("../../config/Admin/database");

const getPolicies = async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM settings WHERE variable IN ('privacy_policy', 'terms_and_conditions')");
        const policies = {
            privacy_policy: "",
            terms_and_conditions: ""
        };
        for (const row of rows) {
            policies[row.variable] = row.value;
        }
        res.json({ success: true, data: policies });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const updatePolicies = async (req, res) => {
    try {
        const { privacy_policy, terms_and_conditions } = req.body;
        if (privacy_policy !== undefined) {
            await pool.query(
                "INSERT INTO settings (variable, value, created_at, updated_at) VALUES ('privacy_policy', ?, NOW(), NOW()) ON DUPLICATE KEY UPDATE value = ?, updated_at = NOW()",
                [privacy_policy, privacy_policy]
            );
        }
        if (terms_and_conditions !== undefined) {
            await pool.query(
                "INSERT INTO settings (variable, value, created_at, updated_at) VALUES ('terms_and_conditions', ?, NOW(), NOW()) ON DUPLICATE KEY UPDATE value = ?, updated_at = NOW()",
                [terms_and_conditions, terms_and_conditions]
            );
        }
        res.json({ success: true, message: 'Policies updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getPolicies,
    updatePolicies
};
