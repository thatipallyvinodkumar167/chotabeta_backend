const { query } = require("../../config/seller/database");
const { asyncHandler } = require("../../utils/seller/async-handler");
const bcrypt = require('bcryptjs');

const getRoles = asyncHandler(async (req, res) => {
  const roles = await query(
    "SELECT * FROM roles WHERE guard_name = 'seller'"
  );
  res.json({ success: true, data: roles });
});

const getPermissions = asyncHandler(async (req, res) => {
  const permissions = await query(
    "SELECT * FROM permissions WHERE guard_name = 'seller'"
  );
  res.json({ success: true, data: permissions });
});

const getRoleById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const roles = await query('SELECT * FROM roles WHERE id = ?', [id]);
  if (roles.length === 0) {
    return res.status(404).json({ success: false, message: 'Role not found' });
  }

  // Get permissions associated with this role
  const permissions = await query(
    `SELECT p.* 
     FROM permissions p
     JOIN role_has_permissions rhp ON p.id = rhp.permission_id
     WHERE rhp.role_id = ?`,
    [id]
  );

  res.json({
    success: true,
    data: {
      role: roles[0],
      permissions
    }
  });
});

const createRole = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ success: false, message: 'Role name is required' });
  }
  const result = await query(
    "INSERT INTO roles (name, guard_name, team_id, created_at, updated_at) VALUES (?, 'seller', 4, NOW(), NOW())",
    [name]
  );
  res.json({ success: true, message: 'Role created successfully', data: { id: result.insertId, name } });
});

const updateRole = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ success: false, message: 'Role name is required' });
  }
  await query(
    "UPDATE roles SET name = ?, updated_at = NOW() WHERE id = ? AND guard_name = 'seller'",
    [name, id]
  );
  res.json({ success: true, message: 'Role updated successfully' });
});

const deleteRole = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  await query("START TRANSACTION");
  try {
    // Delete role_has_permissions association
    await query("DELETE FROM role_has_permissions WHERE role_id = ?", [id]);
    // Delete model_has_roles association
    await query("DELETE FROM model_has_roles WHERE role_id = ?", [id]);
    // Delete role itself
    await query("DELETE FROM roles WHERE id = ? AND guard_name = 'seller'", [id]);
    await query("COMMIT");
    res.json({ success: true, message: 'Role deleted successfully' });
  } catch (error) {
    await query("ROLLBACK");
    throw error;
  }
});

const updateRolePermissions = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { permissionIds } = req.body; // array of permission IDs
  if (!Array.isArray(permissionIds)) {
    return res.status(400).json({ success: false, message: 'permissionIds must be an array' });
  }

  await query("START TRANSACTION");
  try {
    let roleId = id;
    
    // If the provided ID is not a number (e.g., "Staff" or "Store Manager")
    if (isNaN(roleId)) {
      const roles = await query("SELECT id FROM roles WHERE name = ? AND guard_name = 'seller'", [id]);
      if (roles.length === 0) {
        await query("ROLLBACK");
        return res.status(404).json({ success: false, message: 'Role not found' });
      }
      roleId = roles[0].id;
    }

    // Delete current permissions
    await query("DELETE FROM role_has_permissions WHERE role_id = ?", [roleId]);
    
    // Insert new permissions
    if (permissionIds.length > 0) {
      const values = permissionIds.map(permId => [permId, roleId]);
      await query(
        "INSERT INTO role_has_permissions (permission_id, role_id) VALUES ?",
        [values]
      );
    }
    
    await query("COMMIT");
    res.json({ success: true, message: 'Permissions updated successfully' });
  } catch (error) {
    await query("ROLLBACK");
    throw error;
  }
});

const getSystemUsers = asyncHandler(async (req, res) => {
  const users = await query(
    `SELECT u.id, u.name, u.email, u.mobile, u.created_at, GROUP_CONCAT(r.name) as roles
     FROM users u
     LEFT JOIN model_has_roles mhr ON u.id = mhr.model_id AND mhr.model_type = 'App\\\\Models\\\\User'
     LEFT JOIN roles r ON mhr.role_id = r.id
     WHERE u.id = 7 OR u.id IN (SELECT user_id FROM seller_user WHERE seller_id = 4)
     GROUP BY u.id`
  );

  const formatted = users.map(user => ({
    id: user.id,
    name: user.name,
    email: user.email,
    mobile: user.mobile,
    roles: user.roles ? user.roles.split(',') : [],
    created_at: user.created_at
  }));

  res.json({ success: true, data: formatted });
});

const createSystemUser = asyncHandler(async (req, res) => {
  const { name, email, mobile, password, roleIds } = req.body;
  if (!name || !email || !mobile || !password || !roleIds || !Array.isArray(roleIds)) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  await query("START TRANSACTION");
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Insert into users
    const userResult = await query(
      `INSERT INTO users (name, email, mobile, password, reward_points, status, access_panel, created_at, updated_at) 
       VALUES (?, ?, ?, ?, 0.00, 'active', 'seller', NOW(), NOW())`,
      [name, email, mobile, hashedPassword]
    );
    const userId = userResult.insertId;
    
    // Map user to seller ID 4
    await query(
      "INSERT INTO seller_user (user_id, seller_id, created_at, updated_at) VALUES (?, 4, NOW(), NOW())",
      [userId]
    );
    
    // Assign roles in model_has_roles
    if (roleIds.length > 0) {
      const values = roleIds.map(roleId => [roleId, 'App\\Models\\User', userId]);
      await query(
        "INSERT INTO model_has_roles (role_id, model_type, model_id) VALUES ?",
        [values]
      );
    }
    
    await query("COMMIT");
    res.json({ success: true, message: 'System user created successfully', data: { id: userId } });
  } catch (error) {
    await query("ROLLBACK");
    throw error;
  }
});

const updateSystemUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, email, mobile, password, roleIds } = req.body;
  if (!name || !email || !mobile || !roleIds || !Array.isArray(roleIds)) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  await query("START TRANSACTION");
  try {
    // Update user info
    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      await query(
        "UPDATE users SET name = ?, email = ?, mobile = ?, password = ?, updated_at = NOW() WHERE id = ?",
        [name, email, mobile, hashedPassword, id]
      );
    } else {
      await query(
        "UPDATE users SET name = ?, email = ?, mobile = ?, updated_at = NOW() WHERE id = ?",
        [name, email, mobile, id]
      );
    }
    
    // Update roles
    await query(
      "DELETE FROM model_has_roles WHERE model_id = ? AND model_type = 'App\\\\Models\\\\User'",
      [id]
    );
    if (roleIds.length > 0) {
      const values = roleIds.map(roleId => [roleId, 'App\\Models\\User', id]);
      await query(
        "INSERT INTO model_has_roles (role_id, model_type, model_id) VALUES ?",
        [values]
      );
    }
    
    await query("COMMIT");
    res.json({ success: true, message: 'System user updated successfully' });
  } catch (error) {
    await query("ROLLBACK");
    throw error;
  }
});

const deleteSystemUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (parseInt(id) === 7) {
    return res.status(400).json({ success: false, message: 'Cannot delete primary admin user' });
  }

  await query("START TRANSACTION");
  try {
    // Delete roles mapping
    await query(
      "DELETE FROM model_has_roles WHERE model_id = ? AND model_type = 'App\\\\Models\\\\User'",
      [id]
    );
    
    // Delete seller mapping
    await query("DELETE FROM seller_user WHERE user_id = ?", [id]);
    
    // Delete user from users
    await query("DELETE FROM users WHERE id = ?", [id]);
    
    await query("COMMIT");
    res.json({ success: true, message: 'System user deleted successfully' });
  } catch (error) {
    await query("ROLLBACK");
    throw error;
  }
});

module.exports = {
  getRoles,
  getPermissions,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
  updateRolePermissions,
  getSystemUsers,
  createSystemUser,
  updateSystemUser,
  deleteSystemUser
};
