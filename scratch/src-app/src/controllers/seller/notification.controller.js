const { query } = require("../../config/seller/database");
const { asyncHandler } = require("../../utils/seller/async-handler");

const getNotifications = asyncHandler(async (req, res) => {
  // In a real app we would use req.user.id (e.g. 4)
  // For demonstration, we'll fetch notifications intended for sellers, or just recent ones.
  const notifications = await query(
    `SELECT * FROM notifications 
     WHERE notifiable_type = 'App\\\\Models\\\\User'
     ORDER BY created_at DESC LIMIT 50`
  );

  const formattedNotifications = notifications.map(notif => {
    let parsedData = {};
    try {
      parsedData = JSON.parse(notif.data);
    } catch (e) {}

    return {
      id: notif.id,
      title: parsedData.title || 'Notification',
      subTitle: parsedData.type || notif.type.split('\\').pop(),
      type: parsedData.type || 'system',
      sentTo: parsedData.sent_to || 'seller',
      message: parsedData.message || 'You have a new notification.',
      status: notif.read_at ? 'Read' : 'Unread',
      createdAt: new Date(notif.created_at).toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      })
    };
  });

  res.json({
    success: true,
    data: formattedNotifications
  });
});

const markAsRead = asyncHandler(async (req, res) => {
  // Mark all as read for the user
  await query(
    `UPDATE notifications 
     SET read_at = NOW() 
     WHERE notifiable_type = 'App\\\\Models\\\\User' AND read_at IS NULL`
  );
  res.json({ success: true, message: 'All notifications marked as read' });
});

const deleteNotification = asyncHandler(async (req, res) => {
  const { id } = req.params;
  await query('DELETE FROM notifications WHERE id = ?', [id]);
  res.json({ success: true, message: 'Notification deleted successfully' });
});

module.exports = {
  getNotifications,
  markAsRead,
  deleteNotification
};
