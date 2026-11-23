const express = require('express');
const router = express.Router();
const { getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse } = require('../controllers/courseController');
const authenticate = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');
const validateRequest = require('../middleware/validateRequest');
const { createCourseValidator, updateCourseValidator } = require('../validators/courseValidator');

router.use(authenticate);

router.get('/', getAllCourses);
router.get('/:id', getCourseById);
router.post('/', authorize('admin'), createCourseValidator, validateRequest, createCourse);
router.put('/:id', authorize('admin'), updateCourseValidator, validateRequest, updateCourse);
router.delete('/:id', authorize('admin'), deleteCourse);

module.exports = router;
