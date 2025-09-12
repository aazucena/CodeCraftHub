const express = require('express');
const { validate } = require('../middleware/validation');
const { authLimiter } = require('../middleware/rateLimit');
const {
  validateRegistration,
  validateLogin,
  validatePasswordUpdate
} = require('../validators/userValidator');
const {
  register,
  login,
  updatePassword,
  logout
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use('/login', authLimiter);

router.post('/register', validate(validateRegistration), register);
router.post('/login', validate(validateLogin), login);
router.post('/logout', logout);

router.use(protect);

router.patch('/updatepassword', validate(validatePasswordUpdate), updatePassword);

module.exports = router;
