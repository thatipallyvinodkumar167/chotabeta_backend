const express = require("express");
const cors    = require("cors");
const path    = require("path");
const bcrypt  = require("bcryptjs");
const fs      = require("fs");
const dotenv  = require("dotenv");

// Load the single .env file
dotenv.config({ path: path.join(__dirname, ".env") });

// =========================================================
// 1. Imports
// =========================================================
const logger = require("./utils/logger");
const { testConnection: testAdminConnection, query: adminQuery } = require("./config/Admin/database");
const { testConnection: testSellerConnection, query: sellerQuery } = require("./config/seller/database");
const { adminRouter, sellerRouter } = require("./routes");
const adminAuthController = require("./controllers/admin/auth.controller");
const { asyncHandler } = require("./utils/admin/async-handler");
const { notFoundHandler: adminNotFoundHandler } = require("./middleware/admin/not-found");
const { errorHandler:   adminErrorHandler }     = require("./middleware/admin/error-handler");
const { notFoundHandler: sellerNotFoundHandler } = require("./middleware/seller/not-found");
const { errorHandler:   sellerErrorHandler }     = require("./middleware/seller/error-handler");

// Ports directly from .env
const ADMIN_PORT  = Number(process.env.PORT        || 5000);
const SELLER_PORT = Number(process.env.SELLER_PORT || 5008);

logger.server("=========================================================");
logger.server("Starting Unified Chota Beta Backend (Admin + Seller)...");
logger.server(`Admin  port : ${ADMIN_PORT}`);
logger.server(`Seller port : ${SELLER_PORT}`);
logger.server("=========================================================");

// =========================================================
// 2. Admin Express App Setup
// =========================================================
const adminApp = express();

adminApp.use(cors({ origin: (origin, cb) => cb(null, true), credentials: true }));
adminApp.use(express.json({ limit: "50mb" }));
adminApp.use(express.urlencoded({ limit: "50mb", extended: true }));

// HTTP request logger — logs every request + response status + duration
adminApp.use(logger.requestMiddleware("ADMIN"));

// Serve static uploads
adminApp.use("/Uploads", express.static(path.join(__dirname, "uploads")));
adminApp.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Admin Health Check
adminApp.get("/health", async (_req, res) => {
  try {
    const tables = await adminQuery("SHOW TABLES");
    fs.writeFileSync(path.join(__dirname, "health_tables.json"), JSON.stringify(tables, null, 2));
    logger.info(`[Admin] Health check passed — ${tables.length} tables found`);
    res.json({ success: true, message: "Admin Console Backend server is running", tablesCount: tables.length });
  } catch (err) {
    logger.error("[Admin] Health check DB query failed", err);
    res.json({ success: true, message: "Admin Console Backend server is running but database query failed", error: err.message });
  }
});

// Root level auth routes for baseurl/public/admin/login requirement
adminApp.post("/public/admin/login", asyncHandler(adminAuthController.adminLogin));

// Mount Admin Routes
adminApp.use("/admin", adminRouter);
adminApp.use("/api",   adminRouter);
adminApp.use("/",      sellerRouter);

// Admin Error Handlers
adminApp.use(adminNotFoundHandler);
adminApp.use(adminErrorHandler);


// =========================================================
// 3. Seller Express App Setup
// =========================================================
const sellerApp = express();

sellerApp.use(cors({ origin: (origin, cb) => cb(null, true), credentials: true }));
sellerApp.use(express.json({ limit: "50mb" }));
sellerApp.use(express.urlencoded({ limit: "50mb", extended: true }));

// HTTP request logger — logs every request + response status + duration
sellerApp.use(logger.requestMiddleware("SELLER"));

// Serve static uploads
sellerApp.use("/Uploads", express.static(path.join(__dirname, "uploads")));
sellerApp.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Seller Health Check
sellerApp.get("/health", async (_req, res) => {
  try {
    const tables = await sellerQuery("SHOW TABLES");
    logger.info(`[Seller] Health check passed — ${tables.length} tables found`);
    res.json({ success: true, message: "Seller Console Backend server is running", tablesCount: tables.length });
  } catch (err) {
    logger.error("[Seller] Health check DB query failed", err);
    res.json({ success: true, message: "Seller Console Backend server is running but database query failed", error: err.message });
  }
});

// Mount Seller Routes
sellerApp.use("/", sellerRouter);

// Seller Error Handlers
sellerApp.use(sellerNotFoundHandler);
sellerApp.use(sellerErrorHandler);


// =========================================================
// 4. Database Seeding & Startup
// =========================================================
async function startAdminServer() {
  try {
    const connection = await testAdminConnection();
    logger.db(`[Admin] Connected to database: ${connection.db}`);

    const tables = await adminQuery("SHOW TABLES");
    fs.writeFileSync(path.join(__dirname, "tables.json"), JSON.stringify(tables, null, 2));
    logger.db(`[Admin] ${tables.length} tables found — written to tables.json`);

    logger.info("[Admin] Ensuring admin_users table exists...");
    await adminQuery(`
      CREATE TABLE IF NOT EXISTS admin_users (
        id           INT AUTO_INCREMENT PRIMARY KEY,
        email        VARCHAR(255) UNIQUE NOT NULL,
        password     VARCHAR(255) NOT NULL,
        status       VARCHAR(50)  DEFAULT 'active',
        access_panel VARCHAR(50)  DEFAULT 'admin',
        name         VARCHAR(255) NULL,
        mobile       VARCHAR(20)  NULL,
        role         VARCHAR(100) NULL,
        created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Ensure columns exist
    try {
      const columns     = await adminQuery("DESCRIBE admin_users");
      const columnNames = columns.map(c => c.Field);
      if (!columnNames.includes("name"))   { await adminQuery("ALTER TABLE admin_users ADD COLUMN name   VARCHAR(255) NULL"); logger.info("[Admin] Added column: name"); }
      if (!columnNames.includes("mobile")) { await adminQuery("ALTER TABLE admin_users ADD COLUMN mobile VARCHAR(20)  NULL"); logger.info("[Admin] Added column: mobile"); }
      if (!columnNames.includes("role"))   { await adminQuery("ALTER TABLE admin_users ADD COLUMN role   VARCHAR(100) NULL"); logger.info("[Admin] Added column: role"); }
    } catch (err) {
      logger.error("[Admin] Error checking admin_users columns", err);
    }

    const adminEmail    = "experts@chotabeta.com";
    const adminPassword = "Bharath@1985";
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    await adminQuery(`INSERT IGNORE INTO admin_users (email, password, status, access_panel, name) VALUES (?, ?, ?, ?, ?)`,
      [adminEmail, hashedPassword, "active", "admin", "Bharath"]);
    await adminQuery(`UPDATE admin_users SET password = ?, name = ? WHERE email = ?`,
      [hashedPassword, "Bharath", adminEmail]);

    logger.info("[Admin] Admin user seeded successfully");

    adminApp.listen(ADMIN_PORT, () => {
      logger.server(`[Admin] API Server running on port ${ADMIN_PORT}`);
    });
  } catch (error) {
    logger.error("[Admin] Failed to start admin server", error);
    process.exit(1);
  }
}

async function startSellerServer() {
  try {
    const connection = await testSellerConnection();
    logger.db(`[Seller] Connected to database: ${connection.db}`);

    sellerApp.listen(SELLER_PORT, () => {
      logger.server(`[Seller] API Server running on port ${SELLER_PORT}`);
    });
  } catch (error) {
    logger.warn(`[Seller] Server could not start: ${error.message}. Admin server continues on port ${ADMIN_PORT}.`);
  }
}

// Start both servers — admin first (critical), seller second (optional)
async function startAll() {
  await startAdminServer();
  startSellerServer().catch((err) => logger.error("[Seller] Startup error", err));
}

startAll();
module.exports = { adminApp };
