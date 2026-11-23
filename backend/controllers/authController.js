const User = require('../models/User');
const Student = require('../models/Student');
const PasswordResetToken = require('../models/PasswordResetToken');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/generateToken');
const { sendSuccess, sendError } = require('../utils/apiResponse');
const { sendPasswordResetEmail } = require('../services/emailService');
const { createAuditLog } = require('../utils/auditLogger');
const { createNotification } = require('../services/notificationService');
const asyncHandler = require('../utils/asyncHandler');
const env = require('../config/environment');

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user) return sendError(res, { statusCode: 401, message: 'Invalid email or password.' });

  if (!user.isActive) {
    return sendError(res, { statusCode: 401, message: 'Account is deactivated. Contact an administrator.' });
  }
  if (user.registrationStatus === 'pending') {
    return sendError(res, { statusCode: 401, message: 'Your registration is pending administrator approval. You will be notified once approved.' });
  }
  if (user.registrationStatus === 'rejected') {
    return sendError(res, { statusCode: 401, message: 'Your registration was rejected. Please contact the administrator for more information.' });
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) return sendError(res, { statusCode: 401, message: 'Invalid email or password.' });

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  const tokenPayload = { id: user._id, role: user.role };
  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);

  await createAuditLog({
    action: 'LOGIN', entity: 'Auth', entityId: user._id,
    description: `User logged in: ${user.email}`, performedBy: user, ipAddress: req.ip,
  });

  return sendSuccess(res, {
    statusCode: 200, message: 'Login successful.',
    data: {
      user: { _id: user._id, name: user.name, email: user.email, role: user.role, studentProfile: user.studentProfile, lastLoginAt: user.lastLoginAt },
      accessToken, refreshToken,
    },
  });
});

// POST /api/auth/register — student self-registration (no auth required)
const register = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, password, registrationNumber, department, programme, academicYear, phoneNumber, gender, dateOfBirth, address } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) return sendError(res, { statusCode: 409, message: 'An account with this email already exists.' });

  const existingStudent = await Student.findOne({
    $or: [{ email: email.toLowerCase() }, { registrationNumber: registrationNumber.toUpperCase() }],
  });
  if (existingStudent) return sendError(res, { statusCode: 409, message: 'A student with this email or registration number already exists.' });

  // Create student profile — inactive until admin approves
  const student = await Student.create({
    firstName, lastName, email, registrationNumber, department, programme,
    academicYear, phoneNumber, gender, dateOfBirth, address,
    admissionDate: new Date(), status: 'Inactive',
  });

  // Create user account — pending, cannot log in yet
  const newUser = await User.create({
    name: `${firstName} ${lastName}`,
    email, passwordHash: password,
    role: 'student', isActive: false,
    registrationStatus: 'pending',
    studentProfile: student._id,
  });

  student.user = newUser._id;
  await student.save();

  // Notify all admins
  const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
  for (const admin of admins) {
    await createNotification({
      recipientId: admin._id,
      title: 'New Student Registration Request',
      message: `${firstName} ${lastName} (${registrationNumber}) has submitted a registration and is awaiting your approval.`,
      type: 'account',
    });
  }

  await createAuditLog({
    action: 'REGISTER', entity: 'User', entityId: newUser._id,
    description: `Student self-registered: ${email} (${registrationNumber}) — pending approval`,
    performedBy: { _id: newUser._id, name: newUser.name, email: newUser.email },
    ipAddress: req.ip,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Registration submitted! You will be able to log in once an administrator approves your account.',
  });
});

// POST /api/auth/refresh
const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken: token } = req.body;
  if (!token) return sendError(res, { statusCode: 401, message: 'Refresh token required.' });

  let decoded;
  try { decoded = verifyRefreshToken(token); }
  catch { return sendError(res, { statusCode: 401, message: 'Invalid or expired refresh token.' }); }

  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) return sendError(res, { statusCode: 401, message: 'User not found or inactive.' });

  const newAccessToken = generateAccessToken({ id: user._id, role: user.role });
  return sendSuccess(res, { data: { accessToken: newAccessToken } });
});

// POST /api/auth/logout
const logout = asyncHandler(async (req, res) => {
  await createAuditLog({
    action: 'LOGOUT', entity: 'Auth', entityId: req.user._id,
    description: `User logged out: ${req.user.email}`, performedBy: req.user, ipAddress: req.ip,
  });
  return sendSuccess(res, { message: 'Logged out successfully.' });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('studentProfile');
  if (!user) return sendError(res, { statusCode: 404, message: 'User not found.' });
  return sendSuccess(res, { data: { user } });
});

// POST /api/auth/forgot-password
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });
  const genericMessage = 'If an account with that email exists, a password reset link has been sent.';

  if (!user || !user.isActive) return sendSuccess(res, { message: genericMessage });

  await PasswordResetToken.deleteMany({ user: user._id });
  const { plainToken, hash } = PasswordResetToken.generateToken();
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  await PasswordResetToken.create({ user: user._id, tokenHash: hash, expiresAt });

  const resetLink = `${env.FRONTEND_URL}/reset-password?token=${plainToken}&email=${encodeURIComponent(user.email)}`;
  const result = await sendPasswordResetEmail({ to: user.email, name: user.name, resetLink });

  await createAuditLog({
    action: 'FORGOT_PASSWORD', entity: 'Auth', entityId: user._id,
    description: `Password reset requested for: ${user.email}`, performedBy: user, ipAddress: req.ip,
  });

  if (!result.sent && env.NODE_ENV === 'development') {
    return sendSuccess(res, { message: genericMessage, data: { _devNote: 'Email not configured. Use this link for testing only.', _devResetLink: result.devLink } });
  }
  return sendSuccess(res, { message: genericMessage });
});

// POST /api/auth/reset-password
const resetPassword = asyncHandler(async (req, res) => {
  const { token, email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) return sendError(res, { statusCode: 400, message: 'Invalid or expired reset token.' });

  const resetToken = await PasswordResetToken.findOne({ user: user._id, used: false, expiresAt: { $gt: new Date() } }).select('+tokenHash');
  if (!resetToken || !resetToken.verifyToken(token)) return sendError(res, { statusCode: 400, message: 'Invalid or expired reset token.' });

  resetToken.used = true;
  await resetToken.save();
  user.passwordHash = password;
  await user.save();
  await PasswordResetToken.deleteMany({ user: user._id });

  await createAuditLog({
    action: 'PASSWORD_RESET', entity: 'Auth', entityId: user._id,
    description: `Password reset for: ${user.email}`, performedBy: user, ipAddress: req.ip,
  });
  return sendSuccess(res, { message: 'Password reset successfully. You can now log in.' });
});

// PUT /api/auth/change-password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!user) return sendError(res, { statusCode: 404, message: 'User not found.' });

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) return sendError(res, { statusCode: 400, message: 'Current password is incorrect.' });

  user.passwordHash = newPassword;
  await user.save();

  await createAuditLog({
    action: 'CHANGE_PASSWORD', entity: 'Auth', entityId: user._id,
    description: `Password changed by: ${user.email}`, performedBy: user, ipAddress: req.ip,
  });
  return sendSuccess(res, { message: 'Password changed successfully.' });
});

module.exports = { login, register, refreshToken, logout, getMe, forgotPassword, resetPassword, changePassword };
