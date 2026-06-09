const { query } = require("../src/config/database");

async function checkSchema() {
  try {
    const permSchema = await query("DESCRIBE permissions");
    console.log("permissions schema:", JSON.stringify(permSchema, null, 2));

    const rolePermSchema = await query("DESCRIBE role_has_permissions");
    console.log("role_has_permissions schema:", JSON.stringify(rolePermSchema, null, 2));

    const permissions = await query("SELECT * FROM permissions LIMIT 5");
    console.log("permissions sample:", JSON.stringify(permissions, null, 2));

    process.exit(0);
  } catch (error) {
    console.error("Error checking schema:", error);
    process.exit(1);
  }
}

checkSchema();
