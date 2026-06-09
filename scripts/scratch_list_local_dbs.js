const mysql = require("mysql2/promise");

async function run() {
  try {
    const connection = await mysql.createConnection({
      host: "127.0.0.1",
      port: 3307,
      user: "root",
      password: ""
    });
    
    const [dbs] = await connection.query("SHOW DATABASES");
    console.log("Databases on 3307:");
    console.log(dbs);
    
    for (const db of dbs) {
      const dbName = db.Database;
      if (dbName === 'information_schema' || dbName === 'performance_schema' || dbName === 'mysql' || dbName === 'sys') continue;
      
      const [tables] = await connection.query(`SHOW TABLES FROM \`${dbName}\``);
      console.log(`\nDatabase: ${dbName} has ${tables.length} tables`);
      
      // If we find seller_statements, count rows!
      const hasStatements = tables.some(t => Object.values(t)[0] === 'seller_statements');
      if (hasStatements) {
        const [count] = await connection.query(`SELECT COUNT(*) AS count FROM \`${dbName}\`.seller_statements`);
        console.log(`-> seller_statements row count: ${count[0].count}`);
        
        const [pending] = await connection.query(`SELECT COUNT(*) AS count FROM \`${dbName}\`.seller_statements WHERE settlement_status = 'pending'`);
        console.log(`-> pending: ${pending[0].count}`);
        
        const [settled] = await connection.query(`SELECT COUNT(*) AS count FROM \`${dbName}\`.seller_statements WHERE settlement_status = 'settled'`);
        console.log(`-> settled: ${settled[0].count}`);
      }
    }
    
    await connection.end();
    process.exit(0);
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

run();
