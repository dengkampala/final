const Enrollment = require('../models/Enrollment');
const Student = require('../models/Student');
const Course = require('../models/Course');
const { sendSuccess, sendError, sendPaginated } = require('../utils/apiResponse');
const { createAuditLog } = require('../utils/auditLogger');
const { createNotification } = require('../services/notificationService');
const asyncHandler = require('../utils/asyncHandler');

const getAllEnrollments = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, student, course, status, academicYear, semester, sort = '-createdAt' } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const filter = {};
  if (student) filter.student = student;
  if (course) filter.course = course;
  if (status) filter.status = status;
  if (academicYear) filter.academicYear = academicYear;
  if (semester) filter.semester = semester;

  const [enrollments, total] = await Promise.all([
    Enrollment.find(filter)
      .populate('student', 'firstName lastName registrationNumber email')
      .populate({ path: 'course', populate: { path: 'department', select: 'name code' } })
      .sort(sort).skip(skip).limit(parseInt(limit)).lean(),
    Enrollment.countDocuments(filter),
  ]);
  return sendPaginated(res, { data: enrollments, total, page, limit });
});

const getEnrollmentById = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findById(req.params.id)
    .populate('student', 'firstName lastName registrationNumber email')
    .populate({ path: 'course', populate: { path: 'department', select: 'name code' } })
    .lean();
  if (!enrollment) return sendError(res, { statusCode: 404, message: 'Enrollment not found.' });

  if (req.user.role === 'student') {
    const studentProfileId = req.user.studentProfile?.toString();
    if (enrollment.student._id.toString() !== studentProfileId) {
      return sendError(res, { statusCode: 403, message: 'Access denied.' });
    }
  }
  return sendSuccess(res, { data: { enrollment } });
});

const createEnrollment = asyncHandler(async (req, res) => {
  const { student, course, academicYear, semester, notes } = req.body;

  if (req.user.role === 'student') {
    const studentProfileId = req.user.studentProfile?.toString();
    if (student !== studentProfileId) {
      return sendError(res, { statusCode: 403, message: 'You can only enroll yourself.' });
    }
  }

  const [studentDoc, courseDoc] = await Promise.all([
    Student.findById(student),
    Course.findById(course),
  ]);
  if (!studentDoc) return sendError(res, { statusCode: 404, message: 'Student not found.' });
  if (!courseDoc) return sendError(res, { statusCode: 404, message: 'Course not found.' });
  if (!courseDoc.isActive) return sendError(res, { statusCode: 400, message: 'Course is not active.' });

  const existingCount = await Enrollment.countDocuments({ course, status: 'Approved' });
  if (existingCount >= courseDoc.maxEnrollment) {
    return sendError(res, { statusCode: 400, message: 'Course has reached maximum enrollment capacity.' });
  }

  const enrollment = await Enrollment.create({
    student, course, academicYear, semester, notes,
    enrolledBy: req.user._id,
    status: req.user.role === 'admin' ? 'Approved' : 'Pending',
  });

  if (studentDoc.user) {
    await createNotification({
      recipientId: studentDoc.user,
      title: 'Enrollment Confirmed',
      message: `You have been enrolled in ${courseDoc.name} (${courseDoc.code}) for ${semester} semester ${academicYear}.`,
      type: 'enrollment',
      createdBy: req.user._id,
    });
  }

  await createAuditLog({
    action: 'CREATE', entity: 'Enrollment', entityId: enrollment._id,
    description: `Enrollment created: ${studentDoc.registrationNumber} -> ${courseDoc.code} (${academicYear} ${semester})`,
    performedBy: req.user, ipAddress: req.ip,
  });

  const populated = await Enrollment.findById(enrollment._id)
    .populate('student', 'firstName lastName registrationNumber')
    .populate('course', 'name code creditUnits');
  return sendSuccess(res, { statusCode: 201, message: 'Enrollment created successfully.', data: { enrollment: populated } });
});

const updateEnrollment = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findById(req.params.id);
  if (!enrollment) return sendError(res, { statusCode: 404, message: 'Enrollment not found.' });

  if (req.user.role === 'student') {
    const studentProfileId = req.user.studentProfile?.toString();
    if (enrollment.student.toString() !== studentProfileId) {
      return sendError(res, { statusCode: 403, message: 'Access denied.' });
    }
    // Students can only withdraw
    if (req.body.status && req.body.status !== 'Withdrawn') {
      return sendError(res, { statusCode: 403, message: 'Students can only withdraw from enrollments.' });
    }
    enrollment.status = 'Withdrawn';
  } else {
    const fields = ['status', 'grade', 'score', 'notes'];
    fields.forEach(f => { if (req.body[f] !== undefined) enrollment[f] = req.body[f]; });
  }

  await enrollment.save();
  await createAuditLog({
    action: 'UPDATE', entity: 'Enrollment', entityId: enrollment._id,
    description: `Enrollment updated: status=${enrollment.status}`,
    performedBy: req.user, ipAddress: req.ip,
  });

  const populated = await Enrollment.findById(enrollment._id)
    .populate('student', 'firstName lastName registrationNumber')
    .populate('course', 'name code creditUnits');
  return sendSuccess(res, { message: 'Enrollment updated successfully.', data: { enrollment: populated } });
});

const deleteEnrollment = asyncHandler(async (req, res) => {
  const enrollment = await Enrollment.findById(req.params.id);
  if (!enrollment) return sendError(res, { statusCode: 404, message: 'Enrollment not found.' });
  await Enrollment.findByIdAndDelete(req.params.id);
  await createAuditLog({
    action: 'DELETE', entity: 'Enrollment', entityId: enrollment._id,
    description: `Enrollment deleted`, performedBy: req.user, ipAddress: req.ip,
  });
  return sendSuccess(res, { message: 'Enrollment deleted successfully.' });
});

const getMyEnrollments = asyncHandler(async (req, res) => {
  const studentProfileId = req.user.studentProfile;
  if (!studentProfileId) return sendError(res, { statusCode: 404, message: 'No student profile linked to this account.' });

  const enrollments = await Enrollment.find({ student: studentProfileId })
    .populate({ path: 'course', populate: { path: 'department', select: 'name code' } })
    .sort('-createdAt').lean();
  return sendSuccess(res, { data: { enrollments } });
});

module.exports = { getAllEnrollments, getEnrollmentById, createEnrollment, updateEnrollment, deleteEnrollment, getMyEnrollments };
