const express = require('express');
const router = express.Router();
const { getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent, getStudentEnrollments, getStudentStats } = require('../controllers/studentController');
const authenticate = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');
const validateRequest = require('../middleware/validateRequest');
const { createStudentValidator, updateStudentValidator } = require('../validators/studentValidator');

router.use(authenticate);

router.get('/stats', authorize('admin'), getStudentStats);
router.get('/', authorize('admin'), getAllStudents);
router.post('/', authorize('admin'), createStudentValidator, validateRequest, createStudent);
router.get('/:id', authorize('admin', 'student'), getStudentById);
router.put('/:id', authorize('admin', 'student'), updateStudentValidator, validateRequest, updateStudent);
router.delete('/:id', authorize('admin'), deleteStudent);
router.get('/:id/enrollments', authorize('admin', 'student'), getStudentEnrollments);

module.exports = router;
