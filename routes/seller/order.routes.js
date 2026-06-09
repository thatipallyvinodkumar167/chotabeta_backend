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
orderRouter.get("/order-returns", getReturns);
orderRouter.get("/:id", getOrderById);
orderRouter.put("/returns/:id", updateReturnStatus);
orderRouter.put("/:id/:status", updateOrderStatus);

module.exports = {
  orderRouter,
};
