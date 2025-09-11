const connectDB = require('./db');
const authConfig = require('./auth');
const logger = require('./logger');

module.exports = {
  connectDB,
  authConfig,
  logger,
};