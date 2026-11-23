const express = require('express');
const router = express.Router();
const { getMyNotifications, markAsRead, markAllAsRead, getUnreadCount, createAdminNotification } = require('../controllers/notificationController');
const authenticate = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

router.use(authenticate);

router.get('/', getMyNotifications);
router.get('/unread-count', getUnreadCount);
router.put('/mark-all-read', markAllAsRead);
router.put('/:id/read', markAsRead);
router.post('/', authorize('admin'), createAdminNotification);

module.exports = router;
