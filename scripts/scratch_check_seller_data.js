const { query, testConnection } = require("./src/config/seller/database");

async function checkData() {
  try {
    const dbInfo = await testConnection();
    console.log("Database connection test:", dbInfo);

    const tables = await query("SHOW TABLES");
    console.log("Tables in database:", tables.map(t => Object.values(t)[0]));

    const usersCount = await query("SELECT COUNT(*) AS count FROM users");
    console.log("Total users in DB:", usersCount[0].count);

    const user7 = await query("SELECT * FROM users WHERE id = 7");
    console.log("User 7 details:", user7);

    const sellersCount = await query("SELECT COUNT(*) AS count FROM sellers");
    console.log("Total sellers in DB:", sellersCount[0].count);

    const seller4 = await query("SELECT * FROM sellers WHERE id = 4");
    console.log("Seller 4 details:", seller4);

    const statementsCount = await query("SELECT COUNT(*) AS count FROM seller_statements");
    console.log("Total seller statements in DB:", statementsCount[0].count);

    const statementsSeller4Count = await query("SELECT COUNT(*) AS count FROM seller_statements WHERE seller_id = 4");
    console.log("Statements for seller 4 in DB:", statementsSeller4Count[0].count);

    if (statementsSeller4Count[0].count > 0) {
      const sampleStatements = await query("SELECT * FROM seller_statements WHERE seller_id = 4 LIMIT 5");
      console.log("Sample statements for seller 4:", JSON.stringify(sampleStatements, null, 2));
    } else {
      console.log("No seller statements found for seller 4!");
    }

    process.exit(0);
  } catch (error) {
    console.error("Error in checkData:", error);
    process.exit(1);
  }
}

checkData();
