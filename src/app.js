const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const errorHandler = require('./middlewares/errorHandler');
const logger = require('./utils/logger');

const app = express();

// Middleware setup
app.use(helmet()); // Security headers
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

// HTTP request logging using morgan, redirected to winston logger
app.use(morgan('combined', {
  stream: {
    write: message => logger.info(message.trim()),
  },
}));

// Routes
app.use('/auth', authRoutes);
app.use('/users', userRoutes);

// Health check endpoint
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Centralized error handling middleware
app.use(errorHandler);

module.exports = app;

