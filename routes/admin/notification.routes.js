const express = require('express');
const router = express.Router();
const controller = require('../../controllers/admin/notification.controller');

router.get('/', controller.getNotifications);
router.post('/mark-all-read', controller.markAllAsRead);
router.put('/:id/read', controller.markAsRead);
router.delete('/:id', controller.deleteNotification);

module.exports = {
    notificationRouter: router
};
