const { Notification } = require('../models');

// Fetch all notifications for logged-in user
const getMyNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const notifications = await Notification.findAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']]
    });
    return res.json(notifications);
  } catch (error) {
    console.error('getMyNotifications error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Mark a notification as read
const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const notification = await Notification.findByPk(id);
    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    if (notification.user_id !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    notification.is_read = true;
    await notification.save();

    return res.json({ message: 'Notification marked as read', notification });
  } catch (error) {
    console.error('markAsRead error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Mark all notifications as read
const markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    await Notification.update(
      { is_read: true },
      { where: { user_id: userId, is_read: false } }
    );
    return res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('markAllAsRead error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getMyNotifications,
  markAsRead,
  markAllAsRead
};
