const authService = require('../services/authService');
const emailSender = require('../utils/emailSender');
const logger = require('../config/logger');

/**
 * POST /auth/register
 * Registers a new user
 */
async function register(req, res, next) {
  try {
    const { email, password, profile } = req.body;
    const user = await authService.registerUser({ email, password, profile });
    res.status(201).json({ message: 'User registered successfully', user: user.toJSON() });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /auth/login
 * Authenticates user and returns JWT token
 */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const { user, token } = await authService.authenticateUser(email, password);
    res.json({ token, user: user.toJSON() });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /auth/forgot-password
 * Initiates password reset process
 */
async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const user = await require('../models/User').findOne({ email });
    if (!user) {
      // Respond with success to avoid revealing user existence
      return res.status(200).json({ message: 'If the email exists, a reset link has been sent' });
    }
    const resetToken = await authService.generatePasswordResetToken(user);

    // Construct reset URL
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    // Send password reset email
    await emailSender.sendPasswordResetEmail(email, resetUrl);

    res.json({ message: 'Password reset email sent' });
  } catch (error) {
    logger.error('forgotPassword error:', error);
    next(error);
  }
}

/**
 * POST /auth/reset-password
 * Resets password using token
 */
async function resetPassword(req, res, next) {
  try {
    const { token, newPassword } = req.body;
    await authService.resetPassword(token, newPassword);
    res.json({ message: 'Password has been reset successfully' });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  forgotPassword,
  resetPassword,
};