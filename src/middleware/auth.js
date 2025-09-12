const User = require('../models/User');
const APIError = require('../utils/APIError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyToken } = require('../utils/security');

exports.protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new APIError('You are not logged in. Please log in to get access.', 401));
  }

  try {
    const decoded = verifyToken(token);
    const currentUser = await User.findById(decoded.id).select('+isActive');

    if (!currentUser || !currentUser.isActive) {
      return next(new APIError('The user belonging to this token no longer exists.', 401));
    }

    req.user = currentUser;
    next();
  } catch (error) {
    return next(new APIError('Invalid or expired token. Please log in again.', 401));
  }
});

exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new APIError('You do not have permission to perform this action', 403));
    }
    next();
  };
};

exports.optionalAuth = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = verifyToken(token);
      const currentUser = await User.findById(decoded.id).select('+isActive');
      
      if (currentUser && currentUser.isActive) {
        req.user = currentUser;
      }
    } catch (error) {
      // Do nothing, continue without user
    }
  }

  next();
});
