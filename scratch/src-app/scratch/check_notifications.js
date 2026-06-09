const { query } = require("../src/config/database");

async function checkNotifications() {
  try {
    const tables = ["app_notifications", "notifications"];
    for (const table of tables) {
      const exists = await query(`SHOW TABLES LIKE '${table}'`);
      if (exists.length > 0) {
        console.log(`\n--- Schema for table: ${table} ---`);
        const columns = await query(`DESCRIBE ${table}`);
        console.log(JSON.stringify(columns, null, 2));

        const count = await query(`SELECT COUNT(*) AS total FROM ${table}`);
        console.log(`Total records in ${table}: ${count[0].total}`);

        if (count[0].total > 0) {
          const sample = await query(`SELECT * FROM ${table} LIMIT 2`);
          console.log(`Sample records:`, JSON.stringify(sample, null, 2));
        }
      } else {
        console.log(`Table '${table}' does not exist.`);
      }
    }
    process.exit(0);
  } catch (error) {
    console.error("Error checking tables:", error);
    process.exit(1);
  }
}

checkNotifications();
