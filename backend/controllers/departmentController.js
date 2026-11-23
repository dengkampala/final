const Department = require('../models/Department');
const Student = require('../models/Student');
const Course = require('../models/Course');
const { sendSuccess, sendError, sendPaginated } = require('../utils/apiResponse');
const { createAuditLog } = require('../utils/auditLogger');
const asyncHandler = require('../utils/asyncHandler');

const getAllDepartments = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, search, isActive, sort = 'name' } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const filter = {};
  if (search) filter.$or = [{ name: { $regex: search, $options: 'i' } }, { code: { $regex: search, $options: 'i' } }];
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const [departments, total] = await Promise.all([
    Department.find(filter).sort(sort).skip(skip).limit(parseInt(limit)).lean(),
    Department.countDocuments(filter),
  ]);
  return sendPaginated(res, { data: departments, total, page, limit });
});

const getDepartmentById = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id).lean();
  if (!department) return sendError(res, { statusCode: 404, message: 'Department not found.' });
  const [studentCount, courseCount] = await Promise.all([
    Student.countDocuments({ department: req.params.id }),
    Course.countDocuments({ department: req.params.id }),
  ]);
  return sendSuccess(res, { data: { department: { ...department, studentCount, courseCount } } });
});

const createDepartment = asyncHandler(async (req, res) => {
  const { name, code, description, head } = req.body;
  const department = await Department.create({ name, code: code.toUpperCase(), description, head, createdBy: req.user._id });
  await createAuditLog({ action: 'CREATE', entity: 'Department', entityId: department._id, description: `Department created: ${code} - ${name}`, performedBy: req.user, ipAddress: req.ip });
  return sendSuccess(res, { statusCode: 201, message: 'Department created successfully.', data: { department } });
});

const updateDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id);
  if (!department) return sendError(res, { statusCode: 404, message: 'Department not found.' });
  const fields = ['name', 'code', 'description', 'head', 'isActive'];
  fields.forEach(f => { if (req.body[f] !== undefined) department[f] = req.body[f]; });
  if (req.body.code) department.code = req.body.code.toUpperCase();
  await department.save();
  await createAuditLog({ action: 'UPDATE', entity: 'Department', entityId: department._id, description: `Department updated: ${department.code}`, performedBy: req.user, ipAddress: req.ip });
  return sendSuccess(res, { message: 'Department updated successfully.', data: { department } });
});

const deleteDepartment = asyncHandler(async (req, res) => {
  const department = await Department.findById(req.params.id);
  if (!department) return sendError(res, { statusCode: 404, message: 'Department not found.' });
  const [studentCount, courseCount] = await Promise.all([
    Student.countDocuments({ department: req.params.id }),
    Course.countDocuments({ department: req.params.id }),
  ]);
  if (studentCount > 0 || courseCount > 0) {
    department.isActive = false;
    await department.save();
    await createAuditLog({ action: 'DEACTIVATE', entity: 'Department', entityId: department._id, description: `Department deactivated (has ${studentCount} students, ${courseCount} courses): ${department.code}`, performedBy: req.user, ipAddress: req.ip });
    return sendSuccess(res, { message: `Department deactivated (cannot delete — has ${studentCount} students and ${courseCount} courses).` });
  }
  await Department.findByIdAndDelete(req.params.id);
  await createAuditLog({ action: 'DELETE', entity: 'Department', entityId: department._id, description: `Department deleted: ${department.code}`, performedBy: req.user, ipAddress: req.ip });
  return sendSuccess(res, { message: 'Department deleted successfully.' });
});

const getDepartmentStudents = asyncHandler(async (req, res) => {
  const students = await Student.find({ department: req.params.id }).sort('-createdAt').lean();
  return sendSuccess(res, { data: { students } });
});

const getDepartmentCourses = asyncHandler(async (req, res) => {
  const courses = await Course.find({ department: req.params.id }).sort('name').lean();
  return sendSuccess(res, { data: { courses } });
});

module.exports = { getAllDepartments, getDepartmentById, createDepartment, updateDepartment, deleteDepartment, getDepartmentStudents, getDepartmentCourses };
