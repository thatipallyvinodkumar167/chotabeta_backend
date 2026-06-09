const express = require("express");
const cors = require("cors");
const path = require("path");

const { env } = require("./config/seller/env");
const { apiRouter } = require("./routes/seller");
const { notFoundHandler } = require("./middleware/seller/not-found");
const { errorHandler } = require("./middleware/seller/error-handler");

const app = express();

// Set up CORS using the allowed origins or local env CORS
const allowedOrigins = [
  env.corsOrigin,
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin) || origin.startsWith("http://localhost:")) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Static uploads
app.use("/Uploads", express.static(path.join(__dirname, "../uploads")));
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Health check endpoint
app.get("/health", async (req, res) => {
  try {
    const { query } = require("./config/seller/database");
    const tables = await query("SHOW TABLES");
    res.json({
      success: true,
      message: "Seller Console Backend server is running",
      tablesCount: tables.length,
    });
  } catch (err) {
    res.json({
      success: true,
      message: "Seller Console Backend server is running but database query failed",
      error: err.message,
    });
  }
});

// Mount routes
app.use("/api/seller", apiRouter);
app.use("/api", apiRouter);

// Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = {
  app,
};
