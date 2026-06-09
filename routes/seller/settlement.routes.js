const express = require("express");
const {
  getSettlements,
  createSettlement,
  updateSettlement,
  deleteSettlement
} = require("../../controllers/seller/settlement.controller");

const settlementRouter = express.Router();

settlementRouter.get("/", getSettlements);
settlementRouter.post("/", createSettlement);
settlementRouter.put("/:id", updateSettlement);
settlementRouter.delete("/:id", deleteSettlement);

module.exports = {
  settlementRouter,
};
