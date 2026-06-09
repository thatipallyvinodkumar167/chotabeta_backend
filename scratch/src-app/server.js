const { app: adminApp } = require("./src/app-admin");
const { env: adminEnv } = require("./src/config/Admin/env");
const { testConnection: testAdminConnection, query: adminQuery } = require("./src/config/Admin/database");
const bcrypt = require("bcryptjs");

const { app: sellerApp } = require("./src/app-seller");
const { env: sellerEnv } = require("./src/config/seller/env");
const { testConnection: testSellerConnection } = require("./src/config/seller/database");

console.log("=========================================================");
console.log("Starting Unified Chota Beta Backend (Admin + Seller)...");
console.log("=========================================================");

console.log("DEBUG: RENDER =", process.env.RENDER);
console.log("DEBUG: PORT =", process.env.PORT);
console.log("DEBUG: DB_SOURCE =", process.env.DB_SOURCE);
console.log("DEBUG: adminEnv.dbHost =", adminEnv.dbHost);
console.log("DEBUG: sellerEnv.dbHost =", sellerEnv.dbHost);

async function startAdminServer() {
  try {
    const connection = await testAdminConnection();
    console.log(`Connected to MySQL database (Admin): ${connection.db}`);

    const tables = await adminQuery("SHOW TABLES");
    const fs = require("fs");
    const path = require("path");
    fs.writeFileSync(path.join(__dirname, "tables.json"), JSON.stringify(tables, null, 2));
    console.log("DB Tables successfully written to tables.json!");

    console.log("Creating admin_users table if it doesn't exist...");
    await adminQuery(`
      CREATE TABLE IF NOT EXISTS admin_users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        status VARCHAR(50) DEFAULT 'active',
        access_panel VARCHAR(50) DEFAULT 'admin',
        name VARCHAR(255) NULL,
        mobile VARCHAR(20) NULL,
        role VARCHAR(100) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Ensure columns exist on startup if the table was created previously without them
    try {
      const columns = await adminQuery('DESCRIBE admin_users');
      const columnNames = columns.map(c => c.Field);
      if (!columnNames.includes('name')) {
        await adminQuery('ALTER TABLE admin_users ADD COLUMN name VARCHAR(255) NULL');
      }
      if (!columnNames.includes('mobile')) {
        await adminQuery('ALTER TABLE admin_users ADD COLUMN mobile VARCHAR(20) NULL');
      }
      if (!columnNames.includes('role')) {
        await adminQuery('ALTER TABLE admin_users ADD COLUMN role VARCHAR(100) NULL');
      }
    } catch (err) {
      console.error('Error ensuring admin_users columns exist on startup:', err);
    }

    const adminEmail = "experts@chotabeta.com";
    const adminPassword = "Bharath@1985";
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    await adminQuery(`
      INSERT IGNORE INTO admin_users (email, password, status, access_panel)
      VALUES (?, ?, ?, ?)
    `, [adminEmail, hashedPassword, "active", "admin"]);
    
    await adminQuery(`
      UPDATE admin_users SET password = ? WHERE email = ?
    `, [hashedPassword, adminEmail]);
    console.log("Admin user seeded successfully.");

    adminApp.listen(adminEnv.port, () => {
      console.log(`Admin Console API Server running on port ${adminEnv.port}`);
    });
  } catch (error) {
    console.error("Failed to start admin server:", error.message);
    console.error(
      "Database config (Admin):",
      JSON.stringify(
        {
          host: adminEnv.dbHost,
          port: adminEnv.dbPort,
          database: adminEnv.dbName,
          user: adminEnv.dbUser,
          ssl: adminEnv.dbSsl,
        },
        null,
        2
      )
    );
    process.exit(1);
  }
}

async function startSellerServer() {
  try {
    const connection = await testSellerConnection();
    console.log(`Connected to MySQL database (Seller): ${connection.db}`);
    
    sellerApp.listen(sellerEnv.port, () => {
      console.log(`Seller Console API Server running on port ${sellerEnv.port}`);
    });
  } catch (error) {
    // On cPanel/shared hosting, seller runs on a separate port (5008) which may not
    // be available. Log a warning but do NOT exit — admin server must keep running.
    console.warn(
      `[WARN] Seller server could not start: ${error.message}. ` +
      `Admin server will continue running normally on port ${adminEnv.port}.`
    );
  }
}

// Start both servers — admin first (critical), seller second (optional on cPanel)
async function startAll() {
  // Admin must always start. If it fails, exit.
  await startAdminServer();

  // Seller is started in parallel but its failure is non-fatal (see startSellerServer above).
  startSellerServer().catch((err) =>
    console.warn("[WARN] Seller server error:", err.message)
  );
}

startAll();
