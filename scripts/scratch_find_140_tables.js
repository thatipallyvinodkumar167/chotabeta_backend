const mysql = require("mysql2/promise");

async function run() {
  try {
    const connection = await mysql.createConnection({
      host: "127.0.0.1",
      port: 3307,
      user: "root",
      password: "",
      database: "chotabetasuresh_shanaya"
    });
    
    const [tables] = await connection.query("SHOW TABLES");
    console.log("All tables and row counts:");
    
    const results = [];
    for (const row of tables) {
      const tableName = Object.values(row)[0];
      const [count] = await connection.query(`SELECT COUNT(*) AS count FROM \`${tableName}\``);
      const rowCount = count[0].count;
      results.push({ table: tableName, count: rowCount });
    }
    
    results.sort((a, b) => b.count - a.count);
    results.forEach(r => {
      console.log(`${r.table}: ${r.count}`);
    });
    
    await connection.end();
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

run();
