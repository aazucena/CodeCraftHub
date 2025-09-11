const express = require('express');
const userController = require('../controllers/userController');
const authMiddleware = require('../middlewares/authMiddleware');
const validateRequest = require('../middlewares/validateRequest');
const { body } = require('express-validator');

const router = express.Router();

// Protect all routes
router.use(authMiddleware.verifyToken);

// GET /users/me
router.get('/me', userController.getProfile);

// PUT /users/me
const updateProfileValidation = [
  body('firstName').optional().isString().trim(),
  body('lastName').optional().isString().trim(),
  body('bio').optional().isString(),
  body('avatarUrl').optional().isURL().withMessage('avatarUrl must be a valid URL'),
];
router.put('/me', updateProfileValidation, validateRequest, userController.updateProfile);

// PUT /users/:id/roles - admin only
const updateRolesValidation = [
  body('roles').isArray().withMessage('Roles must be an array'),
  body('roles.*').isIn(['learner', 'instructor', 'admin']).withMessage('Invalid role'),
];
router.put('/:id/roles', authMiddleware.requireRole('admin'), updateRolesValidation, validateRequest, userController.updateRoles);

module.exports = router;