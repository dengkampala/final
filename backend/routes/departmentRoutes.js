const express = require('express');
const router = express.Router();
const { getAllDepartments, getDepartmentById, createDepartment, updateDepartment, deleteDepartment, getDepartmentStudents, getDepartmentCourses } = require('../controllers/departmentController');
const authenticate = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');
const validateRequest = require('../middleware/validateRequest');
const { createDepartmentValidator, updateDepartmentValidator } = require('../validators/departmentValidator');

// Public — needed by the student registration form (no login required)
router.get('/', getAllDepartments);
router.get('/:id/courses', getDepartmentCourses);

// All routes below require authentication
router.use(authenticate);

router.get('/:id', getDepartmentById);
router.post('/', authorize('admin'), createDepartmentValidator, validateRequest, createDepartment);
router.put('/:id', authorize('admin'), updateDepartmentValidator, validateRequest, updateDepartment);
router.delete('/:id', authorize('admin'), deleteDepartment);
router.get('/:id/students', authorize('admin'), getDepartmentStudents);

module.exports = router;
