const { body } = require('express-validator');

const createStudentValidator = [
  body('firstName').trim().notEmpty().withMessage('First name is required').isLength({ max: 50 }),
  body('lastName').trim().notEmpty().withMessage('Last name is required').isLength({ max: 50 }),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('registrationNumber').trim().notEmpty().withMessage('Registration number is required'),
  body('department').isMongoId().withMessage('Valid department ID is required'),
  body('programme').trim().notEmpty().withMessage('Programme is required'),
  body('academicYear')
    .isIn(['Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5', 'Postgraduate'])
    .withMessage('Valid academic year is required'),
  body('admissionDate').optional().isISO8601().withMessage('Valid admission date is required'),
  body('gender')
    .optional()
    .isIn(['Male', 'Female', 'Other', 'Prefer not to say'])
    .withMessage('Invalid gender value'),
  body('phoneNumber').optional().trim().isLength({ max: 20 }),
];

const updateStudentValidator = [
  body('firstName').optional().trim().notEmpty().isLength({ max: 50 }),
  body('lastName').optional().trim().notEmpty().isLength({ max: 50 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('phoneNumber').optional().trim().isLength({ max: 20 }),
  body('gender').optional().isIn(['Male', 'Female', 'Other', 'Prefer not to say']),
  body('programme').optional().trim().notEmpty(),
  body('academicYear')
    .optional()
    .isIn(['Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5', 'Postgraduate']),
  body('status')
    .optional()
    .isIn(['Active', 'Inactive', 'Graduated', 'Suspended', 'Withdrawn']),
  body('address').optional().trim().isLength({ max: 300 }),
];

module.exports = { createStudentValidator, updateStudentValidator };
