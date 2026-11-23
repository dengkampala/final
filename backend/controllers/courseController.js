const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { sendSuccess, sendError, sendPaginated } = require('../utils/apiResponse');
const { createAuditLog } = require('../utils/auditLogger');
const asyncHandler = require('../utils/asyncHandler');

const getAllCourses = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, search, department, semester, academicYear, isActive, sort = 'name' } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const filter = {};
  if (search) filter.$or = [{ name: { $regex: search, $options: 'i' } }, { code: { $regex: search, $options: 'i' } }];
  if (department) filter.department = department;
  if (semester) filter.semester = semester;
  if (academicYear) filter.academicYear = academicYear;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const [courses, total] = await Promise.all([
    Course.find(filter).populate('department', 'name code').sort(sort).skip(skip).limit(parseInt(limit)).lean(),
    Course.countDocuments(filter),
  ]);
  return sendPaginated(res, { data: courses, total, page, limit });
});

const getCourseById = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id).populate('department', 'name code').lean();
  if (!course) return sendError(res, { statusCode: 404, message: 'Course not found.' });
  const enrollmentCount = await Enrollment.countDocuments({ course: req.params.id });
  return sendSuccess(res, { data: { course: { ...course, enrollmentCount } } });
});

const createCourse = asyncHandler(async (req, res) => {
  const data = { ...req.body, code: req.body.code?.toUpperCase(), createdBy: req.user._id };
  const course = await Course.create(data);
  await createAuditLog({ action: 'CREATE', entity: 'Course', entityId: course._id, description: `Course created: ${course.code} - ${course.name}`, performedBy: req.user, ipAddress: req.ip });
  const populated = await Course.findById(course._id).populate('department', 'name code');
  return sendSuccess(res, { statusCode: 201, message: 'Course created successfully.', data: { course: populated } });
});

const updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return sendError(res, { statusCode: 404, message: 'Course not found.' });
  const fields = ['name', 'description', 'department', 'creditUnits', 'academicYear', 'semester', 'lecturer', 'maxEnrollment', 'isActive'];
  fields.forEach(f => { if (req.body[f] !== undefined) course[f] = req.body[f]; });
  await course.save();
  await createAuditLog({ action: 'UPDATE', entity: 'Course', entityId: course._id, description: `Course updated: ${course.code}`, performedBy: req.user, ipAddress: req.ip });
  const populated = await Course.findById(course._id).populate('department', 'name code');
  return sendSuccess(res, { message: 'Course updated successfully.', data: { course: populated } });
});

const deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return sendError(res, { statusCode: 404, message: 'Course not found.' });
  const enrollmentCount = await Enrollment.countDocuments({ course: req.params.id });
  if (enrollmentCount > 0) {
    course.isActive = false;
    await course.save();
    await createAuditLog({ action: 'DEACTIVATE', entity: 'Course', entityId: course._id, description: `Course deactivated (has ${enrollmentCount} enrollments): ${course.code}`, performedBy: req.user, ipAddress: req.ip });
    return sendSuccess(res, { message: `Course deactivated (cannot delete — has ${enrollmentCount} enrollments).` });
  }
  await Course.findByIdAndDelete(req.params.id);
  await createAuditLog({ action: 'DELETE', entity: 'Course', entityId: course._id, description: `Course deleted: ${course.code}`, performedBy: req.user, ipAddress: req.ip });
  return sendSuccess(res, { message: 'Course deleted successfully.' });
});

module.exports = { getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse };
