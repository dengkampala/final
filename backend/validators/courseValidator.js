const { body } = require('express-validator');

const createCourseValidator = [
  body('code')
    .trim()
    .notEmpty()
    .withMessage('Course code is required')
    .toUpperCase()
    .isLength({ max: 20 }),
  body('name').trim().notEmpty().withMessage('Course name is required').isLength({ max: 200 }),
  body('department').isMongoId().withMessage('Valid department ID is required'),
  body('creditUnits')
    .isInt({ min: 1, max: 6 })
    .withMessage('Credit units must be between 1 and 6'),
  body('academicYear').trim().notEmpty().withMessage('Academic year is required'),
  body('semester')
    .isIn(['First', 'Second', 'Summer'])
    .withMessage('Semester must be First, Second, or Summer'),
  body('description').optional().trim().isLength({ max: 1000 }),
  body('lecturer').optional().trim().isLength({ max: 100 }),
  body('maxEnrollment').optional().isInt({ min: 1 }),
];

const updateCourseValidator = [
  body('name').optional().trim().notEmpty().isLength({ max: 200 }),
  body('department').optional().isMongoId(),
  body('creditUnits').optional().isInt({ min: 1, max: 6 }),
  body('academicYear').optional().trim().notEmpty(),
  body('semester').optional().isIn(['First', 'Second', 'Summer']),
  body('description').optional().trim().isLength({ max: 1000 }),
  body('lecturer').optional().trim().isLength({ max: 100 }),
  body('maxEnrollment').optional().isInt({ min: 1 }),
  body('isActive').optional().isBoolean(),
];

module.exports = { createCourseValidator, updateCourseValidator };
