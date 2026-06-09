const express = require("express");
const {
  getNotifications,
  markAllAsRead,
  markAsRead,
  deleteNotification
} = require("../../controllers/seller/notification.controller");

const notificationRouter = express.Router();

notificationRouter.get("/", getNotifications);
notificationRouter.post("/mark-all-read", markAllAsRead);
notificationRouter.put("/:id/mark-read", markAsRead);
notificationRouter.put("/:id/mark-unread", markAsRead);
notificationRouter.delete("/:id", deleteNotification);

module.exports = {
  notificationRouter,
};
