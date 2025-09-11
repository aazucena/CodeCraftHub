const userService = require('../services/userService');

/**
 * GET /users/me
 * Returns the profile of the authenticated user
 */
async function getProfile(req, res, next) {
  try {
    const user = await userService.getUserById(req.user.sub);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /users/me
 * Updates profile of the authenticated user
 */
async function updateProfile(req, res, next) {
  try {
    const updatedUser = await userService.updateUserProfile(req.user.sub, req.body);
    res.json(updatedUser);
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /users/:id/roles
 * Updates roles of a user (admin only)
 */
async function updateRoles(req, res, next) {
  try {
    const { id } = req.params;
    const { roles } = req.body;
    const updatedUser = await userService.updateUserRoles(id, roles);
    res.json(updatedUser);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  updateRoles,
};