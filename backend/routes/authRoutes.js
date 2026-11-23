const express = require('express');
const router = express.Router();
const { login, refreshToken, logout, getMe, forgotPassword, resetPassword, changePassword, register } = require('../controllers/authController');
const authenticate = require('../middleware/authenticate');
const { authLimiter } = require('../middleware/rateLimiter');
const validateRequest = require('../middleware/validateRequest');
const { loginValidator, forgotPasswordValidator, resetPasswordValidator, changePasswordValidator } = require('../validators/authValidator');
const { body } = require('express-validator');

const registerValidator = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter')
    .matches(/[a-z]/).withMessage('Password must contain a lowercase letter')
    .matches(/[0-9]/).withMessage('Password must contain a number'),
  body('registrationNumber').trim().notEmpty().withMessage('Registration number is required'),
  body('department').isMongoId().withMessage('Valid department is required'),
  body('programme').trim().notEmpty().withMessage('Programme is required'),
  body('academicYear').isIn(['Year 1','Year 2','Year 3','Year 4','Year 5','Postgraduate']).withMessage('Valid academic year is required'),
];

router.post('/login', authLimiter, loginValidator, validateRequest, login);
router.post('/register', authLimiter, registerValidator, validateRequest, register);
router.post('/refresh', refreshToken);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, getMe);
router.post('/forgot-password', authLimiter, forgotPasswordValidator, validateRequest, forgotPassword);
router.post('/reset-password', authLimiter, resetPasswordValidator, validateRequest, resetPassword);
router.put('/change-password', authenticate, changePasswordValidator, validateRequest, changePassword);

module.exports = router;
