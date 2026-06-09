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
    
    const [counts] = await connection.query(`
      SELECT seller_id, COUNT(*) AS count 
      FROM seller_statements 
      GROUP BY seller_id
    `);
    
    console.log("Seller Statements count by Seller ID:");
    console.log(counts);
    
    const [statuses] = await connection.query(`
      SELECT settlement_status, COUNT(*) AS count 
      FROM seller_statements 
      GROUP BY settlement_status
    `);
    
    console.log("Seller Statements count by Settlement Status:");
    console.log(statuses);
    
    const [entries] = await connection.query(`
      SELECT entry_type, COUNT(*) AS count 
      FROM seller_statements 
      GROUP BY entry_type
    `);
    
    console.log("Seller Statements count by Entry Type:");
    console.log(entries);
    
    await connection.end();
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

run();
