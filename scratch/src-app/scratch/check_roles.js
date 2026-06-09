const { query } = require("../src/config/database");

async function checkRoles() {
  try {
    const roles = await query("SELECT * FROM roles");
    console.log("Roles in database:", JSON.stringify(roles, null, 2));

    const rolePermissions = await query("SELECT * FROM role_has_permissions LIMIT 10");
    console.log("Role permissions sample:", JSON.stringify(rolePermissions, null, 2));

    process.exit(0);
  } catch (error) {
    console.error("Error checking roles:", error);
    process.exit(1);
  }
}

checkRoles();
