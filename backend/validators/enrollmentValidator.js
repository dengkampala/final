const { body } = require('express-validator');

const createEnrollmentValidator = [
  body('student').isMongoId().withMessage('Valid student ID is required'),
  body('course').isMongoId().withMessage('Valid course ID is required'),
  body('academicYear').trim().notEmpty().withMessage('Academic year is required'),
  body('semester').isIn(['First', 'Second', 'Summer']).withMessage('Semester must be First, Second, or Summer'),
  body('notes').optional().trim().isLength({ max: 500 }),
];

const updateEnrollmentValidator = [
  body('status').optional().isIn(['Pending', 'Approved', 'Rejected', 'Withdrawn', 'Completed']).withMessage('Invalid status'),
  body('grade').optional().isIn(['A', 'B', 'C', 'D', 'E', 'F', null]).withMessage('Invalid grade'),
  body('score').optional().isFloat({ min: 0, max: 100 }),
  body('notes').optional().trim().isLength({ max: 500 }),
];

module.exports = { createEnrollmentValidator, updateEnrollmentValidator };
