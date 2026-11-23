const Notification = require('../models/Notification');

/**
 * Creates a notification for a specific user.
 */
const createNotification = async ({ recipientId, title, message, type = 'system', link = null, createdBy = null }) => {
  try {
    const notification = await Notification.create({
      recipient: recipientId,
      title,
      message,
      type,
      link,
      createdBy,
    });
    return notification;
  } catch (err) {
    console.error('Notification creation failed:', err.message);
    return null;
  }
};

/**
 * Creates the same notification for multiple users.
 */
const broadcastNotification = async ({ recipientIds, title, message, type = 'announcement', createdBy = null }) => {
  try {
    const docs = recipientIds.map((id) => ({
      recipient: id,
      title,
      message,
      type,
      createdBy,
    }));
    await Notification.insertMany(docs, { ordered: false });
  } catch (err) {
    console.error('Broadcast notification failed:', err.message);
  }
};

module.exports = { createNotification, broadcastNotification };
