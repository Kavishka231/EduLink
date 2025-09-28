import Notification from '../models/Notification.js';

// View notifications for logged-in user
export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user_id: req.user._id });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
};

// Mark notification as read
export const markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.notificationId);
    if (!notification) return res.status(404).json({ error: 'Notification not found' });
    if (notification.user_id.toString() !== req.user._id) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    notification.status = 'read';
    await notification.save();
    res.json(notification);
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
};
