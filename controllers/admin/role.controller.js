const { pool } = require('../../config/Admin/database');

const getRoles = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '' } = req.query;
        const offset = (parseInt(page) - 1) * parseInt(limit);
        const parsedLimit = parseInt(limit);

        let whereClauses = [];
        let params = [];

        if (search) {
            whereClauses.push('name LIKE ?');
            params.push(`%${search}%`);
        }

        const whereSQL = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

        const [countResult] = await pool.query(`SELECT COUNT(*) AS total FROM roles ${whereSQL}`, params);
        const total = countResult[0].total;

        const [rows] = await pool.query(
            `SELECT id, name, guard_name AS guardName, created_at AS createdAt FROM roles ${whereSQL} ORDER BY id DESC LIMIT ? OFFSET ?`,
            [...params, parsedLimit, offset]
        );

        // Fetch permissions for these roles
        for (let role of rows) {
            const [perms] = await pool.query(
                `SELECT p.name FROM permissions p 
                 INNER JOIN role_has_permissions rhp ON p.id = rhp.permission_id 
                 WHERE rhp.role_id = ?`,
                [role.id]
            );
            role.permissions = perms.map(p => p.name);
        }

        res.json({
            success: true,
            data: rows,
            pagination: {
                total,
                page: parseInt(page),
                limit: parsedLimit,
                totalPages: Math.ceil(total / parsedLimit)
            }
        });
    } catch (error) {
        console.error('getRoles error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch roles: ' + error.message });
    }
};

const createRole = async (req, res) => {
    try {
        const { name, guardName = 'admin' } = req.body;
        if (!name) {
            return res.status(400).json({ success: false, message: 'Role designation name is required' });
        }

        const [result] = await pool.query(
            'INSERT INTO roles (name, guard_name, created_at, updated_at) VALUES (?, ?, NOW(), NOW())',
            [name, guardName]
        );

        res.status(201).json({ success: true, message: 'Role created successfully', roleId: result.insertId });
    } catch (error) {
        console.error('createRole error:', error);
        res.status(500).json({ success: false, message: 'Failed to create role: ' + error.message });
    }
};

const updateRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, guardName = 'admin' } = req.body;

        const [existing] = await pool.query('SELECT id FROM roles WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Role not found' });
        }

        await pool.query(
            'UPDATE roles SET name = ?, guard_name = ?, updated_at = NOW() WHERE id = ?',
            [name, guardName, id]
        );

        res.json({ success: true, message: 'Role updated successfully' });
    } catch (error) {
        console.error('updateRole error:', error);
        res.status(500).json({ success: false, message: 'Failed to update role: ' + error.message });
    }
};

const deleteRole = async (req, res) => {
    try {
        const { id } = req.params;
        const [existing] = await pool.query('SELECT id FROM roles WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Role not found' });
        }

        await pool.query('DELETE FROM roles WHERE id = ?', [id]);
        res.json({ success: true, message: 'Role deleted successfully' });
    } catch (error) {
        console.error('deleteRole error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete role: ' + error.message });
    }
};

const updateRolePermissions = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        const { id } = req.params;
        const { permissions } = req.body; // Array of permission names, e.g. ['dashboard.view', ...]

        if (!Array.isArray(permissions)) {
            return res.status(400).json({ success: false, message: 'Permissions must be an array' });
        }

        const [existing] = await connection.query('SELECT id FROM roles WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: 'Role not found' });
        }

        await connection.beginTransaction();

        // 1. Delete all existing permissions for this role
        await connection.query('DELETE FROM role_has_permissions WHERE role_id = ?', [id]);

        // 2. Insert the new permissions
        if (permissions.length > 0) {
            for (const permName of permissions) {
                let [perm] = await connection.query('SELECT id FROM permissions WHERE name = ?', [permName]);
                let permId;
                if (perm.length === 0) {
                    const [insertResult] = await connection.query(
                        'INSERT INTO permissions (name, guard_name, created_at, updated_at) VALUES (?, ?, NOW(), NOW())',
                        [permName, 'admin']
                    );
                    permId = insertResult.insertId;
                } else {
                    permId = perm[0].id;
                }

                await connection.query(
                    'INSERT INTO role_has_permissions (permission_id, role_id) VALUES (?, ?)',
                    [permId, id]
                );
            }
        }

        await connection.commit();
        res.json({ success: true, message: 'Permissions updated successfully' });
    } catch (error) {
        await connection.rollback();
        console.error('updateRolePermissions error:', error);
        res.status(500).json({ success: false, message: 'Failed to update permissions: ' + error.message });
    } finally {
        connection.release();
    }
};

const getPermissions = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM permissions ORDER BY name ASC');
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const updatePermissions = async (req, res) => {
    try {
        const { permissions } = req.body;
        if (!Array.isArray(permissions)) {
            return res.status(400).json({ success: false, message: "Permissions must be an array" });
        }
        for (const perm of permissions) {
            const name = perm.name;
            const guardName = perm.guard_name || 'admin';
            if (name) {
                await pool.query(
                    'INSERT INTO permissions (name, guard_name, created_at, updated_at) VALUES (?, ?, NOW(), NOW()) ON DUPLICATE KEY UPDATE guard_name = ?, updated_at = NOW()',
                    [name, guardName, guardName]
                );
            }
        }
        res.json({ success: true, message: "Permissions updated successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getRoles,
    createRole,
    updateRole,
    deleteRole,
    updateRolePermissions,
    getPermissions,
    updatePermissions
};
