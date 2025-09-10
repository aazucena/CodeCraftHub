const UserService = require('../services/userServices');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { validateUserRegistration, validateUserLogin } = require('../validators/userValidator');

/**
 * Controller for user-related endpoints
 */
class UserController {
  /**
   * Register a new user
   */
  static async register(req, res, next) {
    try {
      // Validate input
      const { error } = validateUserRegistration(req.body);
      if (error) return res.status(400).json({ message: error.details[0].message });

      const existingUser = await UserService.findUserByEmail(req.body.email);
      if (existingUser) return res.status(409).json({ message: 'Email already registered' });

      const user = await UserService.createUser(req.body);
      res.status(201).json({ message: 'User created successfully', userId: user._id });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Login user and return JWT
   */
  static async login(req, res, next) {
    try {
      const { error } = validateUserLogin(req.body);
      if (error) return res.status(400).json({ message: error.details[0].message });

      const user = await UserService.findUserByEmail(req.body.email);
      if (!user) return res.status(401).json({ message: 'Invalid email or password' });

      const isMatch = await user.comparePassword(req.body.password);
      if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });

      const token = jwt.sign({ id: user._id, role: user.role }, config.jwtSecret, {
        expiresIn: config.jwtExpiresIn,
      });

      res.json({ token });
    } catch (err) {
      next(err);
    }
  }

  /**
   * Get current user profile
   */
  static async getProfile(req, res, next) {
    try {
      const user = await UserService.findUserById(req.user.id);
      if (!user) return res.status(404).json({ message: 'User not found' });

      res.json({
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt,
      });
    } catch (err) {
      next(err);
    }
  }
}

module.exports = UserController;