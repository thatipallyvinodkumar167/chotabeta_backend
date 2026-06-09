const express = require("express");
const { getStats } = require("../../controllers/admin/stats.controller");

const statsRouter = express.Router();

statsRouter.get("/", getStats);

module.exports = {
  statsRouter,
};
