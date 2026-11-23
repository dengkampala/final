const User = require('../models/User');
const Student = require('../models/Student');
const { sendSuccess, sendError, sendPaginated } = require('../utils/apiResponse');
const { createAuditLog } = require('../utils/auditLogger');
const asyncHandler = require('../utils/asyncHandler');

const getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, search, role, isActive, sort = '-createdAt' } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const filter = {};
  if (search) filter.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
  if (role) filter.role = role;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const [users, total] = await Promise.all([
    User.find(filter).sort(sort).skip(skip).limit(parseInt(limit)).lean(),
    User.countDocuments(filter),
  ]);
  return sendPaginated(res, { data: users, total, page, limit });
});

const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).populate('studentProfile').lean();
  if (!user) return sendError(res, { statusCode: 404, message: 'User not found.' });
  return sendSuccess(res, { data: { user } });
});

const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  // Only admins can create admin accounts
  if (role === 'admin' && req.user.role !== 'admin') {
    return sendError(res, { statusCode: 403, message: 'Only administrators can create admin accounts.' });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) return sendError(res, { statusCode: 409, message: 'A user with this email already exists.' });

  const user = await User.create({ name, email, passwordHash: password, role });

  await createAuditLog({
    action: 'CREATE', entity: 'User', entityId: user._id,
    description: `User account created: ${email} (${role})`,
    performedBy: req.user, ipAddress: req.ip,
  });

  return sendSuccess(res, { statusCode: 201, message: 'User created successfully.', data: { user } });
});

const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return sendError(res, { statusCode: 404, message: 'User not found.' });

  // Prevent privilege escalation — students cannot promote themselves
  if (req.user.role === 'student') {
    return sendError(res, { statusCode: 403, message: 'Access denied.' });
  }

  // Prevent changing role via this endpoint to stop escalation
  if (req.body.role && req.body.role !== user.role) {
    // Only admins can change roles, and cannot demote the last admin
    if (req.body.role !== 'admin' && user.role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin', isActive: true });
      if (adminCount <= 1) {
        return sendError(res, { statusCode: 400, message: 'Cannot demote the last active administrator.' });
      }
    }
    user.role = req.body.role;
  }

  if (req.body.name) user.name = req.body.name;
  if (req.body.isActive !== undefined) {
    if (!req.body.isActive && user.role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin', isActive: true });
      if (adminCount <= 1) {
        return sendError(res, { statusCode: 400, message: 'Cannot deactivate the last active administrator.' });
      }
    }
    user.isActive = req.body.isActive;
  }

  await user.save({ validateBeforeSave: false });

  await createAuditLog({
    action: 'UPDATE', entity: 'User', entityId: user._id,
    description: `User updated: ${user.email}`,
    performedBy: req.user, ipAddress: req.ip,
    metadata: { updatedFields: Object.keys(req.body) },
  });

  return sendSuccess(res, { message: 'User updated successfully.', data: { user } });
});

const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return sendError(res, { statusCode: 404, message: 'User not found.' });

  if (user.role === 'admin') {
    const adminCount = await User.countDocuments({ role: 'admin', isActive: true });
    if (adminCount <= 1) {
      return sendError(res, { statusCode: 400, message: 'Cannot delete the last active administrator.' });
    }
  }

  user.isActive = false;
  await user.save({ validateBeforeSave: false });

  await createAuditLog({
    action: 'DEACTIVATE', entity: 'User', entityId: user._id,
    description: `User deactivated: ${user.email}`,
    performedBy: req.user, ipAddress: req.ip,
  });

  return sendSuccess(res, { message: 'User deactivated successfully.' });
});

const resetUserPassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return sendError(res, { statusCode: 404, message: 'User not found.' });

  const { newPassword } = req.body;
  if (!newPassword) return sendError(res, { statusCode: 400, message: 'New password is required.' });

  user.passwordHash = newPassword;
  await user.save();

  await createAuditLog({
    action: 'RESET_PASSWORD', entity: 'User', entityId: user._id,
    description: `Password reset by admin for user: ${user.email}`,
    performedBy: req.user, ipAddress: req.ip,
  });

  return sendSuccess(res, { message: 'User password reset successfully.' });
});

// GET /api/users/pending
const getPendingRegistrations = asyncHandler(async (req, res) => {
  const pending = await User.find({ registrationStatus: 'pending' })
    .populate('studentProfile')
    .sort('-createdAt')
    .lean();
  return sendSuccess(res, { data: { users: pending, count: pending.length } });
});

// POST /api/users/:id/approve — approve a pending student
const approveRegistration = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).populate('studentProfile');
  if (!user) return sendError(res, { statusCode: 404, message: 'User not found.' });
  if (user.registrationStatus !== 'pending') {
    return sendError(res, { statusCode: 400, message: 'This registration is not in a pending state.' });
  }

  user.registrationStatus = 'approved';
  user.isActive = true;
  await user.save({ validateBeforeSave: false });

  // Activate the student profile too
  if (user.studentProfile) {
    const Student = require('../models/Student');
    await Student.findByIdAndUpdate(user.studentProfile._id || user.studentProfile, { status: 'Active' });
  }

  // Notify the student
  const { createNotification } = require('../services/notificationService');
  await createNotification({
    recipientId: user._id,
    title: 'Registration Approved!',
    message: 'Your CAMPUS360 registration has been approved. You can now log in with your credentials.',
    type: 'account',
    createdBy: req.user._id,
  });

  await createAuditLog({
    action: 'APPROVE_REGISTRATION',
    entity: 'User',
    entityId: user._id,
    description: `Student registration approved: ${user.email}`,
    performedBy: req.user,
    ipAddress: req.ip,
  });

  return sendSuccess(res, { message: `Registration for ${user.name} approved successfully.` });
});

// POST /api/users/:id/reject — reject a pending student
const rejectRegistration = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) return sendError(res, { statusCode: 404, message: 'User not found.' });
  if (user.registrationStatus !== 'pending') {
    return sendError(res, { statusCode: 400, message: 'This registration is not in a pending state.' });
  }

  user.registrationStatus = 'rejected';
  user.registrationNote = reason || 'Registration rejected by administrator.';
  await user.save({ validateBeforeSave: false });

  const { createNotification } = require('../services/notificationService');
  await createNotification({
    recipientId: user._id,
    title: 'Registration Not Approved',
    message: reason
      ? `Your registration was not approved. Reason: ${reason}`
      : 'Your registration was not approved. Please contact the university administration for more information.',
    type: 'account',
    createdBy: req.user._id,
  });

  await createAuditLog({
    action: 'REJECT_REGISTRATION',
    entity: 'User',
    entityId: user._id,
    description: `Student registration rejected: ${user.email}`,
    performedBy: req.user,
    ipAddress: req.ip,
  });

  return sendSuccess(res, { message: `Registration for ${user.name} rejected.` });
});

module.exports = {
  getAllUsers, getUserById, createUser, updateUser, deleteUser, resetUserPassword,
  getPendingRegistrations, approveRegistration, rejectRegistration,
};
