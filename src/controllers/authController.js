const AuthService = require('../services/authService');
const APIError = require('../utils/APIError');
const asyncHandler = require('../utils/asyncHandler');
const { StatusCodes } = require('http-status-codes');

exports.register = asyncHandler(async (req, res, next) => {
  const { user, token } = await AuthService.registerUser(req.body);

  res.status(StatusCodes.CREATED).json({
    status: 'success',
    token,
    data: { user }
  });
});

exports.login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;
  const { user, token } = await AuthService.loginUser(email, password);

  res.status(StatusCodes.OK).json({
    status: 'success',
    token,
    data: { user }
  });
});

exports.updatePassword = asyncHandler(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;
  const user = await AuthService.changePassword(req.user.id, currentPassword, newPassword);

  res.status(StatusCodes.OK).json({
    status: 'success',
    data: { user }
  });
});

exports.logout = asyncHandler(async (req, res, next) => {
  res.status(StatusCodes.OK).json({
    status: 'success',
    message: 'Logged out successfully'
  });
});
