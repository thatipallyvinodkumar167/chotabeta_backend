const express = require("express");
const { asyncHandler } = require("../../utils/admin/async-handler");
const { getOrderItems, updateOrderItem, createOrderItem, deleteOrderItem } = require("../../controllers/admin/order.controller");

const orderRouter = express.Router();

orderRouter.get("/", getOrderItems);
orderRouter.post("/create", createOrderItem);
orderRouter.put("/:id", updateOrderItem);
orderRouter.delete("/:id", deleteOrderItem);

module.exports = {
  orderRouter,
};
