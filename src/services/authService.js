const User = require('../models/User');
const APIError = require('../utils/APIError');
const { signToken } = require('../utils/security');

exports.registerUser = async (userData) => {
  const existingUser = await User.findOne({ email: userData.email.toLowerCase() });
  if (existingUser) {
    throw new APIError('User with this email already exists', 400);
  }

  const user = await User.create(userData);
  const token = signToken(user._id);

  return { user, token };
};

exports.loginUser = async (email, password) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password +isActive');
  
  if (!user || !user.isActive) {
    throw new APIError('Invalid email or password', 401);
  }

  const isPasswordCorrect = await user.correctPassword(password, user.password);
  if (!isPasswordCorrect) {
    throw new APIError('Invalid email or password', 401);
  }

  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });

  const token = signToken(user._id);
  return { user, token };
};

exports.changePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId).select('+password');
  
  if (!user) {
    throw new APIError('User not found', 404);
  }

  const isCurrentPasswordCorrect = await user.correctPassword(currentPassword, user.password);
  if (!isCurrentPasswordCorrect) {
    throw new APIError('Current password is incorrect', 401);
  }

  user.password = newPassword;
  await user.save();

  return user;
};
