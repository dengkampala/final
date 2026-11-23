const express = require('express');
const router = express.Router();
const {
  getAllUsers, getUserById, createUser, updateUser, deleteUser, resetUserPassword,
  getPendingRegistrations, approveRegistration, rejectRegistration,
} = require('../controllers/userController');
const authenticate = require('../middleware/authenticate');
const { authorize } = require('../middleware/authorize');
const { body } = require('express-validator');
const validateRequest = require('../middleware/validateRequest');

router.use(authenticate);
router.use(authorize('admin'));

const createUserValidator = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[A-Z]/).withMessage('Must contain uppercase')
    .matches(/[a-z]/).withMessage('Must contain lowercase')
    .matches(/[0-9]/).withMessage('Must contain number'),
  body('role').isIn(['admin', 'student']).withMessage('Role must be admin or student'),
];

router.get('/pending', getPendingRegistrations);
router.post('/:id/approve', approveRegistration);
router.post('/:id/reject', rejectRegistration);
router.get('/', getAllUsers);
router.post('/', createUserValidator, validateRequest, createUser);
router.get('/:id', getUserById);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);
router.post('/:id/reset-password', [
  body('newPassword').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  validateRequest,
], resetUserPassword);

module.exports = router;
