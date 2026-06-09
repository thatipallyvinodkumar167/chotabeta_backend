const express = require("express");
const { asyncHandler } = require("../../utils/admin/async-handler");
const { getDatabaseHealth } = require("../../controllers/admin/health.controller");

const healthRouter = express.Router();

healthRouter.get("/db", asyncHandler(getDatabaseHealth));

module.exports = {
  healthRouter,
};
