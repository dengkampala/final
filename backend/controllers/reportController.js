const { sendSuccess } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const reportService = require('../services/reportService');
const Student = require('../models/Student');
const Department = require('../models/Department');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalStudents, activeStudents, totalDepartments, totalCourses, totalEnrollments,
    recentStudents, enrollmentsByMonth, studentsByDepartment, popularCourses
  ] = await Promise.all([
    Student.countDocuments(),
    Student.countDocuments({ status: 'Active' }),
    Department.countDocuments({ isActive: true }),
    Course.countDocuments({ isActive: true }),
    Enrollment.countDocuments(),
    Student.find().sort('-createdAt').limit(5).populate('department', 'name code').lean(),
    Enrollment.aggregate([
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
    Student.aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dept' } },
      { $unwind: { path: '$dept', preserveNullAndEmptyArrays: true } },
      { $project: { name: '$dept.name', code: '$dept.code', count: 1 } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
    Enrollment.aggregate([
      { $group: { _id: '$course', count: { $sum: 1 } } },
      { $lookup: { from: 'courses', localField: '_id', foreignField: '_id', as: 'course' } },
      { $unwind: '$course' },
      { $project: { name: '$course.name', code: '$course.code', count: 1 } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
  ]);

  return sendSuccess(res, {
    data: {
      stats: { totalStudents, activeStudents, totalDepartments, totalCourses, totalEnrollments },
      recentStudents, enrollmentsByMonth, studentsByDepartment, popularCourses,
    },
  });
});

const getTotalStudentReport = asyncHandler(async (req, res) => {
  const data = await reportService.getTotalStudentReport();
  return sendSuccess(res, { data });
});

const getDepartmentEnrollmentReport = asyncHandler(async (req, res) => {
  const data = await reportService.getDepartmentEnrollmentReport();
  return sendSuccess(res, { data });
});

const getCourseEnrollmentReport = asyncHandler(async (req, res) => {
  const data = await reportService.getCourseEnrollmentReport();
  return sendSuccess(res, { data });
});

const getAcademicActivityReport = asyncHandler(async (req, res) => {
  const data = await reportService.getAcademicActivityReport();
  return sendSuccess(res, { data });
});

const getStudentStatusReport = asyncHandler(async (req, res) => {
  const data = await reportService.getStudentStatusReport();
  return sendSuccess(res, { data });
});

module.exports = {
  getDashboardStats, getTotalStudentReport, getDepartmentEnrollmentReport,
  getCourseEnrollmentReport, getAcademicActivityReport, getStudentStatusReport,
};
