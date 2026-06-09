const express = require("express");
const { getStats } = require("../../controllers/admin/dashboard.controller");

const dashboardRouter = express.Router();

dashboardRouter.get("/stats", getStats);

module.exports = {
  dashboardRouter,
};
