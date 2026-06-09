const express = require("express");
const {
  getOrders,
  getOrderById,
  updateOrderStatus,
  getReturns,
  updateReturnStatus
} = require("../../controllers/seller/order.controller");

const orderRouter = express.Router();

orderRouter.get("/", getOrders);
orderRouter.get("/returns/list", getReturns);
orderRouter.get("/:id", getOrderById);
orderRouter.put("/:id/status", updateOrderStatus);
orderRouter.put("/returns/:id", updateReturnStatus);

module.exports = {
  orderRouter,
};
