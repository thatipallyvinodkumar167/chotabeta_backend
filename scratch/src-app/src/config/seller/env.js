const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "../../../.env") });

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  // IMPORTANT: Seller must NEVER use process.env.PORT — that port is reserved for the main
  // admin server (grabbed by cPanel Passenger). Seller always uses SELLER_PORT or 5008.
  port: Number(process.env.SELLER_PORT || 5008),
  corsOrigin: process.env.SELLER_CORS_ORIGIN || process.env.CORS_ORIGIN || "http://localhost:5174",
  dbHost: process.env.SELLER_DB_HOST || process.env.LOCAL_DB_HOST || process.env.DB_HOST || "127.0.0.1",
  dbPort: Number(process.env.SELLER_DB_PORT || process.env.LOCAL_DB_PORT || process.env.DB_PORT || 3307),
  dbUser: process.env.SELLER_DB_USER || process.env.LOCAL_DB_USER || process.env.DB_USER || "root",
  dbPassword: process.env.SELLER_DB_PASSWORD !== undefined ? process.env.SELLER_DB_PASSWORD : (process.env.LOCAL_DB_PASSWORD !== undefined ? process.env.LOCAL_DB_PASSWORD : (process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : "")),
  dbName: process.env.SELLER_DB_NAME || process.env.LOCAL_DB_NAME || "chotabetasuresh_shanaya",
  dbSsl: process.env.DB_SSL === "true" || process.env.DB_SSL === "1" || false,
  dbConnectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  jwtSecret: process.env.SELLER_JWT_SECRET || process.env.JWT_SECRET || "change-me-seller-secret",
};

module.exports = {
  env,
};

