const AuditLog = require('../models/AuditLog');
const { sendSuccess, sendPaginated } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getAuditLogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, entity, action, performedBy, sort = '-createdAt' } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const filter = {};
  if (entity) filter.entity = entity;
  if (action) filter.action = { $regex: action, $options: 'i' };
  if (performedBy) filter.performedBy = performedBy;

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .populate('performedBy', 'name email role')
      .sort(sort).skip(skip).limit(parseInt(limit)).lean(),
    AuditLog.countDocuments(filter),
  ]);
  return sendPaginated(res, { data: logs, total, page, limit });
});

const getAuditLogStats = asyncHandler(async (req, res) => {
  const [byEntity, byAction, recent] = await Promise.all([
    AuditLog.aggregate([{ $group: { _id: '$entity', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    AuditLog.aggregate([{ $group: { _id: '$action', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 10 }]),
    AuditLog.find().sort('-createdAt').limit(10).populate('performedBy', 'name email').lean(),
  ]);
  return sendSuccess(res, { data: { byEntity, byAction, recent } });
});

module.exports = { getAuditLogs, getAuditLogStats };
