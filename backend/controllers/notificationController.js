const Notification = require('../models/Notification');
const { sendSuccess, sendError, sendPaginated } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getMyNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, isRead } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const filter = { recipient: req.user._id };
  if (isRead !== undefined) filter.isRead = isRead === 'true';

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort('-createdAt').skip(skip).limit(parseInt(limit)).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipient: req.user._id, isRead: false }),
  ]);
  return sendPaginated(res, { data: notifications, total, page, limit, message: 'Notifications retrieved.' });
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);
  if (!notification) return sendError(res, { statusCode: 404, message: 'Notification not found.' });
  if (notification.recipient.toString() !== req.user._id.toString()) {
    return sendError(res, { statusCode: 403, message: 'Access denied.' });
  }
  notification.isRead = true;
  notification.readAt = new Date();
  await notification.save();
  return sendSuccess(res, { message: 'Notification marked as read.', data: { notification } });
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { isRead: true, readAt: new Date() }
  );
  return sendSuccess(res, { message: 'All notifications marked as read.' });
});

const getUnreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
  return sendSuccess(res, { data: { count } });
});

const createAdminNotification = asyncHandler(async (req, res) => {
  const { recipientId, title, message, type, link } = req.body;
  const notification = await Notification.create({
    recipient: recipientId, title, message, type: type || 'announcement', link, createdBy: req.user._id,
  });
  return sendSuccess(res, { statusCode: 201, message: 'Notification sent.', data: { notification } });
});

module.exports = { getMyNotifications, markAsRead, markAllAsRead, getUnreadCount, createAdminNotification };
