const User = require('../models/userModel');

/**
 * Service layer for user-related DB operations
 */
class UserService {
  /**
   * Create a new user
   * @param {Object} userData
   * @returns {Promise<User>}
   */
  static async createUser(userData) {
    // Password hashing is handled in userModel pre-save hook
    const user = new User(userData);
    return user.save();
  }

  /**
   * Find user by email
   * @param {string} email
   * @returns {Promise<User|null>}
   */
  static async findUserByEmail(email) {
    return User.findOne({ email });
  }

  /**
   * Find user by ID
   * @param {string} id
   * @returns {Promise<User|null>}
   */
  static async findUserById(id) {
    return User.findById(id);
  }
}

module.exports = UserService;
