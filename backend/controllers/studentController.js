const Student = require('../models/Student');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');
const { sendSuccess, sendError, sendPaginated } = require('../utils/apiResponse');
const { createAuditLog } = require('../utils/auditLogger');
const { createNotification } = require('../services/notificationService');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/students
const getAllStudents = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, search, department, status, academicYear, sort = '-createdAt' } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const filter = {};

  if (search) {
    filter.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { registrationNumber: { $regex: search, $options: 'i' } },
    ];
  }
  if (department) filter.department = department;
  if (status) filter.status = status;
  if (academicYear) filter.academicYear = academicYear;

  const [students, total] = await Promise.all([
    Student.find(filter)
      .populate('department', 'name code')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    Student.countDocuments(filter),
  ]);

  return sendPaginated(res, { data: students, total, page, limit });
});

// GET /api/students/:id
const getStudentById = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id)
    .populate('department', 'name code')
    .populate('user', 'email isActive lastLoginAt')
    .lean();

  if (!student) return sendError(res, { statusCode: 404, message: 'Student not found.' });

  // Students can only view their own profile
  if (req.user.role === 'student') {
    const linkedStudentId = req.user.studentProfile?.toString();
    if (req.params.id !== linkedStudentId) {
      return sendError(res, { statusCode: 403, message: 'Access denied.' });
    }
  }

  return sendSuccess(res, { data: { student } });
});

// POST /api/students
const createStudent = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, registrationNumber, department, programme,
    academicYear, admissionDate, gender, dateOfBirth, phoneNumber, address, createAccount, password } = req.body;

  // Check for duplicate email or reg number
  const existing = await Student.findOne({ $or: [{ email }, { registrationNumber }] });
  if (existing) {
    const field = existing.email === email ? 'email' : 'registration number';
    return sendError(res, { statusCode: 409, message: `A student with this ${field} already exists.` });
  }

  const student = await Student.create({
    firstName, lastName, email, registrationNumber, department, programme,
    academicYear, admissionDate, gender, dateOfBirth, phoneNumber, address,
    createdBy: req.user._id,
  });

  let userAccount = null;
  if (createAccount && password) {
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      userAccount = await User.create({
        name: `${firstName} ${lastName}`,
        email,
        passwordHash: password,
        role: 'student',
        studentProfile: student._id,
      });
      student.user = userAccount._id;
      await student.save();
      userAccount.studentProfile = student._id;
      await userAccount.save();

      await createNotification({
        recipientId: userAccount._id,
        title: 'Welcome to CAMPUS360',
        message: `Hello ${firstName}, your student account has been created. Welcome!`,
        type: 'account',
        createdBy: req.user._id,
      });
    }
  }

  await createAuditLog({
    action: 'CREATE',
    entity: 'Student',
    entityId: student._id,
    description: `Student created: ${registrationNumber} - ${firstName} ${lastName}`,
    performedBy: req.user,
    ipAddress: req.ip,
    metadata: { registrationNumber, email, department },
  });

  const populated = await Student.findById(student._id).populate('department', 'name code');
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Student created successfully.',
    data: { student: populated, userAccountCreated: !!userAccount },
  });
});

// PUT /api/students/:id
const updateStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) return sendError(res, { statusCode: 404, message: 'Student not found.' });

  // Fields that only admins can change
  const adminOnlyFields = ['registrationNumber', 'department', 'status', 'academicYear'];
  if (req.user.role === 'student') {
    adminOnlyFields.forEach(f => delete req.body[f]);
    // Students can only update their own profile
    if (req.user.studentProfile?.toString() !== req.params.id) {
      return sendError(res, { statusCode: 403, message: 'Access denied.' });
    }
  }

  const allowedFields = ['firstName', 'lastName', 'email', 'phoneNumber', 'gender',
    'dateOfBirth', 'address', 'profileImage', 'programme'];
  if (req.user.role === 'admin') {
    allowedFields.push(...adminOnlyFields);
  }

  allowedFields.forEach(f => {
    if (req.body[f] !== undefined) student[f] = req.body[f];
  });

  await student.save();

  await createAuditLog({
    action: 'UPDATE',
    entity: 'Student',
    entityId: student._id,
    description: `Student updated: ${student.registrationNumber}`,
    performedBy: req.user,
    ipAddress: req.ip,
    metadata: { updatedFields: Object.keys(req.body) },
  });

  const populated = await Student.findById(student._id).populate('department', 'name code');
  return sendSuccess(res, { message: 'Student updated successfully.', data: { student: populated } });
});

// DELETE /api/students/:id
const deleteStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) return sendError(res, { statusCode: 404, message: 'Student not found.' });

  const { action = 'archive' } = req.query;

  if (action === 'archive') {
    student.status = 'Inactive';
    await student.save();
    await createAuditLog({
      action: 'ARCHIVE',
      entity: 'Student',
      entityId: student._id,
      description: `Student archived: ${student.registrationNumber}`,
      performedBy: req.user,
      ipAddress: req.ip,
    });
    return sendSuccess(res, { message: 'Student archived successfully.' });
  }

  // Hard delete — remove student, linked user account, and all enrollments
  const studentId = student._id;
  const registrationNumber = student.registrationNumber;
  const linkedUserId = student.user;

  await Promise.all([
    Student.findByIdAndDelete(studentId),
    Enrollment.deleteMany({ student: studentId }),
    linkedUserId ? User.findByIdAndDelete(linkedUserId) : Promise.resolve(),
  ]);

  await createAuditLog({
    action: 'DELETE',
    entity: 'Student',
    entityId: studentId,
    description: `Student permanently deleted: ${registrationNumber}`,
    performedBy: req.user,
    ipAddress: req.ip,
    metadata: { registrationNumber, linkedUserDeleted: !!linkedUserId },
  });

  return sendSuccess(res, { message: 'Student and all associated records permanently deleted.' });
});

// GET /api/students/:id/enrollments
const getStudentEnrollments = asyncHandler(async (req, res) => {
  if (req.user.role === 'student') {
    if (req.user.studentProfile?.toString() !== req.params.id) {
      return sendError(res, { statusCode: 403, message: 'Access denied.' });
    }
  }

  const enrollments = await Enrollment.find({ student: req.params.id })
    .populate('course', 'name code creditUnits department semester academicYear')
    .sort('-createdAt')
    .lean();

  return sendSuccess(res, { data: { enrollments } });
});

// GET /api/students/stats
const getStudentStats = asyncHandler(async (req, res) => {
  const [total, active, byDepartment, recent] = await Promise.all([
    Student.countDocuments(),
    Student.countDocuments({ status: 'Active' }),
    Student.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dept' } },
      { $unwind: { path: '$dept', preserveNullAndEmptyArrays: true } },
      { $project: { name: '$dept.name', code: '$dept.code', count: 1 } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
    Student.find().sort('-createdAt').limit(5).populate('department', 'name code').lean(),
  ]);

  return sendSuccess(res, { data: { total, active, byDepartment, recent } });
});

module.exports = { getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent, getStudentEnrollments, getStudentStats };
