const logger = require("../../utils/logger");

function errorHandler(error, req, res, _next) {
  const status = error.statusCode || error.status || 500;
  logger.error(`[Seller] ${req.method} ${req.originalUrl} → ${status} ${error.message}`, status >= 500 ? error : null);
  res.status(status).json({
    success: false,
    message: error.message || "Internal server error",
    ...(error.details ? { errors: error.details } : {}),
  });
}

module.exports = { errorHandler };
