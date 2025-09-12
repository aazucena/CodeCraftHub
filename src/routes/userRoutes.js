const express = require('express');
const { protect, restrictTo } = require('../middleware/auth');
const { validate } = require('../middleware/validation');
const { validateUpdate } = require('../validators/userValidator');
const {
  getMe,
  updateMe,
  deleteMe,
  getAllUsers,
  getUser,
  updateUser,
  deleteUser
} = require('../controllers/userController');

const router = express.Router();

router.use(protect);

router.get('/me', getMe);
router.patch('/me', validate(validateUpdate), updateMe);
router.delete('/me', deleteMe);

// Admin only routes
router.use(restrictTo('admin'));

router.get('/', getAllUsers);
router.get('/:id', getUser);
router.patch('/:id', validate(validateUpdate), updateUser);
router.delete('/:id', deleteUser);

module.exports = router;
