const User = require('../models/User');

/**
 * Get user by ID
 * @param {String} userId
 * @returns {User|null}
 */
async function getUserById(userId) {
  return User.findById(userId).select('-passwordHash -passwordResetToken -passwordResetExpires');
}

/**
 * Update user profile
 * @param {String} userId
 * @param {Object} profileData
 * @returns {User}
 */
async function updateUserProfile(userId, profileData) {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  user.profile = { ...user.profile.toObject(), ...profileData };
  await user.save();
  return user;
}

/**
 * Update user roles (admin only)
 * @param {String} userId
 * @param {Array<String>} roles
 * @returns {User}
 */
async function updateUserRoles(userId, roles) {
  const validRoles = ['learner', 'instructor', 'admin'];
  if (!roles.every(role => validRoles.includes(role))) {
    throw new Error('Invalid roles provided');
  }
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');

  user.roles = roles;
  await user.save();
  return user;
}

module.exports = {
  getUserById,
  updateUserProfile,
  updateUserRoles,
};