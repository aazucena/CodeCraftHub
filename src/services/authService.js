const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { jwtSecret, jwtExpiresIn } = require('../config/auth');
const logger = require('../config/logger');

/**
 * Generate JWT token for authenticated user
 * @param {Object} user - User mongoose document
 * @returns {String} JWT token
 */
function generateToken(user) {
  const payload = {
    sub: user._id.toString(),
    roles: user.roles,
  };
  return jwt.sign(payload, jwtSecret, { expiresIn: jwtExpiresIn });
}

/**
 * Register new user
 * @param {Object} userData - Contains email and password
 * @returns {Object} Created user
 */
async function registerUser(userData) {
  const existingUser = await User.findOne({ email: userData.email });
  if (existingUser) {
    throw new Error('Email already in use');
  }

  // Create user with passwordHash field set to plain password temporarily
  const user = new User({
    email: userData.email,
    passwordHash: userData.password, // Will be hashed in pre-save hook
    roles: userData.roles || ['learner'],
    profile: userData.profile || {},
  });

  await user.save();
  return user;
}

/**
 * Authenticate user with email and password
 * @param {String} email
 * @param {String} password
 * @returns {Object} User and JWT token
 */
async function authenticateUser(email, password) {
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error('Invalid email or password');
  }
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new Error('Invalid email or password');
  }
  const token = generateToken(user);
  return { user, token };
}

/**
 * Generate password reset token and expiry
 * @param {User} user
 * @returns {String} reset token
 */
async function generatePasswordResetToken(user) {
  const resetToken = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.passwordResetExpires = Date.now() + 3600000; // 1 hour
  await user.save();
  return resetToken;
}

/**
 * Reset password using token
 * @param {String} token - plain reset token
 * @param {String} newPassword
 */
async function resetPassword(token, newPassword) {
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  });
  if (!user) {
    throw new Error('Invalid or expired password reset token');
  }
  user.passwordHash = newPassword; // Will be hashed in pre-save hook
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();
}

module.exports = {
  registerUser,
  authenticateUser,
  generateToken,
  generatePasswordResetToken,
  resetPassword,
};