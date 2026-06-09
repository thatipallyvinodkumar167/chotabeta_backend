const mysql = require("mysql2/promise");

async function run() {
  try {
    const connection = await mysql.createConnection({
      host: "127.0.0.1",
      port: 3306,
      user: "root",
      password: "root"
    });
    
    const [dbs] = await connection.query("SHOW DATABASES");
    console.log("Databases on 3306:");
    console.log(dbs);
    
    for (const db of dbs) {
      const dbName = db.Database;
      if (dbName === 'information_schema' || dbName === 'performance_schema' || dbName === 'mysql' || dbName === 'sys') continue;
      
      const [tables] = await connection.query(`SHOW TABLES FROM \`${dbName}\``);
      
      // If we find seller_statements, count rows!
      const hasStatements = tables.some(t => Object.values(t)[0] === 'seller_statements');
      if (hasStatements) {
        const [count] = await connection.query(`SELECT COUNT(*) AS count FROM \`${dbName}\`.seller_statements`);
        console.log(`Database: ${dbName} has seller_statements row count: ${count[0].count}`);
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
