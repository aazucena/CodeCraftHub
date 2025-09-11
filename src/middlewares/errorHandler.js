const logger = require('../config/logger');

/**
 * Centralized error handler middleware
 */
function errorHandler(err, req, res, next) {
  logger.error(err);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({ message: err.message || 'Internal Server Error' });
}

module.exports = errorHandler;