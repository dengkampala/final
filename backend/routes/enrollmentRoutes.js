const express = require('express');
const router = express.Router();
const { getAllEnrollments, getEnrollmentById, createEnrollment, updateEnrollment, deleteEnrollment, getMyEnrollments } = require('../controllers/enrollmentController');
const authenticate = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');
const validateRequest = require('../middleware/validateRequest');
const { createEnrollmentValidator, updateEnrollmentValidator } = require('../validators/enrollmentValidator');

router.use(authenticate);

router.get('/my', authorize('student'), getMyEnrollments);
router.get('/', authorize('admin'), getAllEnrollments);
router.post('/', authorize('admin', 'student'), createEnrollmentValidator, validateRequest, createEnrollment);
router.get('/:id', authorize('admin', 'student'), getEnrollmentById);
router.put('/:id', authorize('admin', 'student'), updateEnrollmentValidator, validateRequest, updateEnrollment);
router.delete('/:id', authorize('admin'), deleteEnrollment);

module.exports = router;
