const { pool } = require("../../config/Admin/database");

const getReturnRequests = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM order_item_returns ORDER BY id DESC');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const updateReturnRequestStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        await pool.query(
            "UPDATE order_item_returns SET return_status = ?, refund_processed_at = NOW(), updated_at = NOW() WHERE id = ?",
            [status || 'refund_processed', id]
        );
        res.json({ success: true, message: 'Return request status updated successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getReturnRequests,
    updateReturnRequestStatus
};
