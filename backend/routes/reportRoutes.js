const express = require('express');
const router = express.Router();
const {
  getDashboardStats, getTotalStudentReport, getDepartmentEnrollmentReport,
  getCourseEnrollmentReport, getAcademicActivityReport, getStudentStatusReport,
} = require('../controllers/reportController');
const authenticate = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');

router.use(authenticate);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/students', getTotalStudentReport);
router.get('/departments', getDepartmentEnrollmentReport);
router.get('/courses', getCourseEnrollmentReport);
router.get('/activity', getAcademicActivityReport);
router.get('/status', getStudentStatusReport);

module.exports = router;
