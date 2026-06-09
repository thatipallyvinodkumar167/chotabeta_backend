const mysql = require("mysql2/promise");

async function tryConnect(config) {
  try {
    const connection = await mysql.createConnection(config);
    console.log(`Successfully connected with config:`, { host: config.host, port: config.port, user: config.user, database: config.database });
    
    // Count tables and seller statements
    const [tables] = await connection.query("SHOW TABLES");
    console.log(`- Total tables: ${tables.length}`);
    
    const hasStatements = tables.some(t => Object.values(t)[0] === 'seller_statements');
    if (hasStatements) {
      const [count] = await connection.query("SELECT COUNT(*) AS count FROM seller_statements");
      console.log(`- seller_statements row count: ${count[0].count}`);
      const [pending] = await connection.query("SELECT COUNT(*) AS count FROM seller_statements WHERE settlement_status = 'pending'");
      console.log(`- pending: ${pending[0].count}`);
      const [settled] = await connection.query("SELECT COUNT(*) AS count FROM seller_statements WHERE settlement_status = 'settled'");
      console.log(`- settled: ${settled[0].count}`);
    }
    
    await connection.end();
    return true;
  } catch (err) {
    console.log(`Failed to connect with config (port ${config.port}):`, err.message);
    return false;
  }
}

async function run() {
  await tryConnect({
    host: "127.0.0.1",
    port: 3306,
    user: "root",
    password: "root",
    database: "chota_beta"
  });
  
  process.exit(0);
}

run();
