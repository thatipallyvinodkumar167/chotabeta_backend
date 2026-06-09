const { pool } = require('../../config/seller/database');

const getNotifications = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '', status = 'all' } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);
        const parsedLimit = parseInt(limit);

        let whereClauses = ["notifiable_type = 'App\\\\Models\\\\User'"];
        let params = [];

        if (search) {
            whereClauses.push('(data LIKE ?)');
            const pattern = `%${search}%`;
            params.push(pattern);
        }

        if (status === 'read') {
            whereClauses.push('read_at IS NOT NULL');
        } else if (status === 'unread') {
            whereClauses.push('read_at IS NULL');
        }

        const whereSQL = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

        // Get total count
        const [countResult] = await pool.query(`SELECT COUNT(*) AS total FROM notifications ${whereSQL}`, params);
        const total = countResult[0].total;

        // Get paginated rows
        const [rows] = await pool.query(
            `SELECT * FROM notifications ${whereSQL} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
            [...params, parsedLimit, offset]
        );

        // Parse JSON data column for frontend convenience
        const parsedRows = rows.map(row => {
            let parsedData = {};
            try {
                parsedData = typeof row.data === 'string' ? JSON.parse(row.data) : (row.data || {});
            } catch (err) {
                parsedData = { title: 'System Notification', message: row.data };
            }
            return {
                ...row,
                data: parsedData
            };
        });

        res.json({
            success: true,
            data: parsedRows,
            pagination: {
                total,
                page: parseInt(page),
                limit: parsedLimit,
                totalPages: Math.ceil(total / parsedLimit)
            }
        });
    } catch (error) {
        console.error('getNotifications error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch notifications: ' + error.message });
    }
};

const markAllAsRead = async (req, res) => {
    try {
        await pool.query("UPDATE notifications SET read_at = NOW(), updated_at = NOW() WHERE notifiable_type = 'App\\\\Models\\\\User' AND read_at IS NULL");
        res.json({ success: true, message: 'All notifications marked as read successfully' });
    } catch (error) {
        console.error('markAllAsRead error:', error);
        res.status(500).json({ success: false, message: 'Failed to mark all as read: ' + error.message });
    }
};

const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        let { status } = req.body;
        
        if (req.originalUrl.includes('mark-unread')) {
            status = 'unread';
        } else if (req.originalUrl.includes('mark-read')) {
            status = 'read';
        }
        
        const [existing] = await pool.query("SELECT id, read_at FROM notifications WHERE id = ? AND notifiable_type = 'App\\\\Models\\\\User'", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Notification not found' });
        }

        let newReadAt;
        if (status === 'unread') {
            newReadAt = null;
        } else if (status === 'read') {
            newReadAt = new Date();
        } else {
            newReadAt = existing[0].read_at ? null : new Date();
        }

        await pool.query('UPDATE notifications SET read_at = ?, updated_at = NOW() WHERE id = ?', [newReadAt, id]);
        res.json({ 
            success: true, 
            message: `Notification marked as ${newReadAt ? 'read' : 'unread'} successfully`,
            read_at: newReadAt
        });
    } catch (error) {
        console.error('markAsRead error:', error);
        res.status(500).json({ success: false, message: 'Failed to mark notification: ' + error.message });
    }
};

const deleteNotification = async (req, res) => {
    try {
        const { id } = req.params;
        const [existing] = await pool.query("SELECT id FROM notifications WHERE id = ? AND notifiable_type = 'App\\\\Models\\\\User'", [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Notification not found' });
        }

        await pool.query('DELETE FROM notifications WHERE id = ?', [id]);
        res.json({ success: true, message: 'Notification deleted successfully' });
    } catch (error) {
        console.error('deleteNotification error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete notification: ' + error.message });
    }
};

module.exports = {
    getNotifications,
    markAllAsRead,
    markAsRead,
    deleteNotification
};
