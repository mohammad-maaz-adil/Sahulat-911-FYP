const Notification = require('../models/Notification');

// Helper: Create a notification for a user (can be called from other controllers)
const createNotification = async ({ userId, type, title, message, targetRoute }) => {
  try {
    return await Notification.create({
      id: `NOTIF-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId,
      type: type || 'INFO',
      title,
      message,
      timestamp: new Date().toISOString(),
      read: false,
      targetRoute: targetRoute || null,
    });
  } catch (error) {
    console.error('Failed to create notification:', error.message);
    return null;
  }
};

exports.createNotification = createNotification;

exports.getMyNotifications = async (req, res) => {
  try {
    // req.user.id is the custom string ID (e.g., CIT-123456, ADM-001)
    const userId = req.user.id;
    const notifications = await Notification.find({ userId })
      .sort({ timestamp: -1 })
      .limit(50);
    res.json({ status: 'success', data: notifications });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.markRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    await Notification.findOneAndUpdate({ id, userId }, { read: true });
    res.json({ status: 'success' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.markAllRead = async (req, res) => {
  try {
    const userId = req.user.id;
    await Notification.updateMany({ userId, read: false }, { read: true });
    res.json({ status: 'success' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
