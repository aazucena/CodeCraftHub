const User = require('../models/User');
const APIError = require('../utils/APIError');

exports.filterObj = (obj, ...allowedFields) => {
  const filteredObj = {};
  Object.keys(obj).forEach(key => {
    if (allowedFields.includes(key)) {
      filteredObj[key] = obj[key];
    }
  });
  return filteredObj;
};

exports.getUserById = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new APIError('User not found', 404);
  }
  return user;
};

exports.getUserByEmail = async (email) => {
  const user = await User.findByEmail(email);
  if (!user) {
    throw new APIError('User not found', 404);
  }
  return user;
};

exports.updateUser = async (userId, updateData) => {
  const user = await User.findByIdAndUpdate(
    userId,
    updateData,
    { new: true, runValidators: true }
  );
  
  if (!user) {
    throw new APIError('User not found', 404);
  }
  
  return user;
};

exports.deactivateUser = async (userId) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { isActive: false },
    { new: true }
  );
  
  if (!user) {
    throw new APIError('User not found', 404);
  }
  
  return user;
};

exports.searchUsers = async (query, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  
  const searchFilter = query ? {
    $or: [
      { 'name.first': { $regex: query, $options: 'i' } },
      { 'name.last': { $regex: query, $options: 'i' } },
      { email: { $regex: query, $options: 'i' } }
    ]
  } : {};
  
  const [users, total] = await Promise.all([
    User.find(searchFilter)
      .select('-__v')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    User.countDocuments(searchFilter)
  ]);
  
  return {
    users,
    total,
    pages: Math.ceil(total / limit),
    currentPage: page
  };
};
