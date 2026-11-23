const express = require('express');
const router = express.Router();
const { getAuditLogs, getAuditLogStats } = require('../controllers/auditLogController');
const authenticate = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

router.use(authenticate);
router.use(authorize('admin'));

router.get('/', getAuditLogs);
router.get('/stats', getAuditLogStats);

module.exports = router;
