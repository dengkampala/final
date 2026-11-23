const Student = require('../models/Student');
const Department = require('../models/Department');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const getTotalStudentReport = async () => {
  const [total, byStatus, byYear] = await Promise.all([
    Student.countDocuments(),
    Student.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Student.aggregate([
      { $group: { _id: '$academicYear', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
  ]);
  return { total, byStatus, byYear };
};

const getDepartmentEnrollmentReport = async () => {
  return Department.aggregate([
    {
      $lookup: {
        from: 'students',
        localField: '_id',
        foreignField: 'department',
        as: 'students',
      },
    },
    {
      $lookup: {
        from: 'courses',
        localField: '_id',
        foreignField: 'department',
        as: 'courses',
      },
    },
    {
      $project: {
        name: 1,
        code: 1,
        isActive: 1,
        studentCount: { $size: '$students' },
        courseCount: { $size: '$courses' },
      },
    },
    { $sort: { studentCount: -1 } },
  ]);
};

const getCourseEnrollmentReport = async () => {
  return Enrollment.aggregate([
    {
      $group: {
        _id: '$course',
        totalEnrollments: { $sum: 1 },
        approved: { $sum: { $cond: [{ $eq: ['$status', 'Approved'] }, 1, 0] } },
        completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
        withdrawn: { $sum: { $cond: [{ $eq: ['$status', 'Withdrawn'] }, 1, 0] } },
      },
    },
    {
      $lookup: {
        from: 'courses',
        localField: '_id',
        foreignField: '_id',
        as: 'course',
      },
    },
    { $unwind: '$course' },
    {
      $project: {
        courseCode: '$course.code',
        courseName: '$course.name',
        creditUnits: '$course.creditUnits',
        totalEnrollments: 1,
        approved: 1,
        completed: 1,
        withdrawn: 1,
      },
    },
    { $sort: { totalEnrollments: -1 } },
  ]);
};

const getAcademicActivityReport = async () => {
  const [enrollmentsByMonth, recentEnrollments] = await Promise.all([
    Enrollment.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
    Enrollment.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('student', 'firstName lastName registrationNumber')
      .populate('course', 'name code')
      .lean(),
  ]);
  return { enrollmentsByMonth, recentEnrollments };
};

const getStudentStatusReport = async () => {
  return Student.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);
};

module.exports = {
  getTotalStudentReport,
  getDepartmentEnrollmentReport,
  getCourseEnrollmentReport,
  getAcademicActivityReport,
  getStudentStatusReport,
};
