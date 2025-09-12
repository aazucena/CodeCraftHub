const UserService = require('../services/userService');
const APIError = require('../utils/APIError');
const asyncHandler = require('../utils/asyncHandler');
const { StatusCodes } = require('http-status-codes');

exports.getMe = asyncHandler(async (req, res, next) => {
  const user = await UserService.getUserById(req.user.id);
  
  res.status(StatusCodes.OK).json({
    status: 'success',
    data: { user }
  });
});

exports.updateMe = asyncHandler(async (req, res, next) => {
  if (req.body.password || req.body.passwordConfirm) {
    return next(new APIError('This route is not for password updates. Please use /updatepassword.', StatusCodes.BAD_REQUEST));
  }

  const filteredBody = UserService.filterObj(
    req.body,
    'name',
    'email',
    'avatar',
    'skills',
    'bio',
    'preferences'
  );

  const updatedUser = await UserService.updateUser(req.user.id, filteredBody);

  res.status(StatusCodes.OK).json({
    status: 'success',
    data: { user: updatedUser }
  });
});

exports.deleteMe = asyncHandler(async (req, res, next) => {
  await UserService.deactivateUser(req.user.id);

  res.status(StatusCodes.NO_CONTENT).json({
    status: 'success',
    data: null
  });
});

exports.getAllUsers = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const search = req.query.search || '';

  const result = await UserService.searchUsers(search, page, limit);

  res.status(StatusCodes.OK).json({
    status: 'success',
    data: result
  });
});

exports.getUser = asyncHandler(async (req, res, next) => {
  const user = await UserService.getUserById(req.params.id);
  
  res.status(StatusCodes.OK).json({
    status: 'success',
    data: { user }
  });
});

exports.updateUser = asyncHandler(async (req, res, next) => {
  const filteredBody = UserService.filterObj(
    req.body,
    'name',
    'email',
    'role',
    'avatar',
    'skills',
    'bio',
    'preferences',
    'isEmailVerified'
  );

  const updatedUser = await UserService.updateUser(req.params.id, filteredBody);

  res.status(StatusCodes.OK).json({
    status: 'success',
    data: { user: updatedUser }
  });
});

exports.deleteUser = asyncHandler(async (req, res, next) => {
  await UserService.deactivateUser(req.params.id);

  res.status(StatusCodes.NO_CONTENT).json({
    status: 'success',
    data: null
  });
});
