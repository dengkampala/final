const { body } = require('express-validator');

const createDepartmentValidator = [
  body('name').trim().notEmpty().withMessage('Department name is required').isLength({ max: 150 }),
  body('code')
    .trim()
    .notEmpty()
    .withMessage('Department code is required')
    .isUppercase()
    .withMessage('Department code must be uppercase')
    .isLength({ max: 20 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('head').optional().trim().isLength({ max: 100 }),
];

const updateDepartmentValidator = [
  body('name').optional().trim().notEmpty().isLength({ max: 150 }),
  body('code').optional().trim().isUppercase().isLength({ max: 20 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('head').optional().trim().isLength({ max: 100 }),
  body('isActive').optional().isBoolean(),
];

module.exports = { createDepartmentValidator, updateDepartmentValidator };
