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
    
    console.log("Checking delivery_boy_assignments in local database...");
    
    const [all] = await connection.query("SELECT COUNT(*) AS count FROM delivery_boy_assignments");
    console.log("Total assignments:", all[0].count);
    
    const [pendingCash] = await connection.query("SELECT COUNT(*) AS count FROM delivery_boy_assignments WHERE cod_cash_collected > cod_cash_submitted");
    console.log("Assignments with cod_cash_collected > cod_cash_submitted:", pendingCash[0].count);
    
    const [rows] = await connection.query("SELECT id, order_id, delivery_boy_id, cod_cash_collected, cod_cash_submitted, cod_submission_status FROM delivery_boy_assignments LIMIT 5");
    console.log("Sample assignments:", rows);
    
    await connection.end();
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

run();
