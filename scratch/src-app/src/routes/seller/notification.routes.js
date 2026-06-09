const express = require("express");
const {
  getNotifications,
  markAsRead,
  deleteNotification
} = require("../../controllers/seller/notification.controller");

const notificationRouter = express.Router();

notificationRouter.get("/", getNotifications);
notificationRouter.put("/mark-read", markAsRead);
notificationRouter.delete("/:id", deleteNotification);

module.exports = {
  notificationRouter,
};
