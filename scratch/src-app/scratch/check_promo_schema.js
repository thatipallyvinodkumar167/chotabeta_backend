const { query } = require("../src/config/database");

async function checkPromo() {
  try {
    const exists = await query("SHOW TABLES LIKE 'promo'");
    if (exists.length > 0) {
      const columns = await query("DESCRIBE promo");
      console.log("promo schema:", JSON.stringify(columns, null, 2));

      const count = await query("SELECT COUNT(*) AS total FROM promo");
      console.log(`Total records in promo: ${count[0].total}`);

      if (count[0].total > 0) {
        const sample = await query("SELECT * FROM promo LIMIT 1");
        console.log("sample promo:", JSON.stringify(sample, null, 2));
      }
    } else {
      console.log("promo table does not exist!");
    }
    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

checkPromo();
