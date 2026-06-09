const mysql = require("mysql2/promise");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "../../.env") });

const pool = mysql.createPool({
  host:            process.env.LOCAL_DB_HOST       || "127.0.0.1",
  port:     Number(process.env.LOCAL_DB_PORT       || 3306),
  user:            process.env.LOCAL_DB_USER        || "root",
  password:        process.env.LOCAL_DB_PASSWORD    ?? "",
  database:        process.env.LOCAL_DB_NAME        || "chotabetasuresh_shanaya",
  ssl: (process.env.DB_SSL === "true") ? { rejectUnauthorized: false } : undefined,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  queueLimit: 0,
});

async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

async function testConnection() {
  const rows = await query("SELECT DATABASE() AS db, NOW() AS connected_at");
  return rows[0];
}

module.exports = { pool, query, testConnection };
