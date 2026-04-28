const Notification = require('../models/Notification');

const getNotifications = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const notifications = await Notification.find({ user: userId })
      .sort({ createdAt: -1 }).limit(30);
    const unreadCount = await Notification.countDocuments({ user: userId, read: false });
    res.render('notifications/index', { title: 'Notifications', notifications, unreadCount });
  } catch (err) { next(err); }
};

const markRead = async (req, res, next) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { read: true }
    );
    res.json({ ok: true });
  } catch (err) { next(err); }
};

const markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
    req.flash('success', 'All notifications marked as read');
    res.redirect('/notifications');
  } catch (err) { next(err); }
};

// Called from other controllers to create a notification
const createNotification = async (userId, type, title, body, link) => {
  try {
    await Notification.create({ user: userId, type, title, body, link });
  } catch { /* non-blocking */ }
};

module.exports = { getNotifications, markRead, markAllRead, createNotification };
