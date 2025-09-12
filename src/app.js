const express = require('express');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');
const cors = require('cors');
const compression = require('compression');
const { apiLimiter } = require('./middleware/rateLimit');

const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');
const APIError = require('./utils/APIError');
const { StatusCodes } = require('http-status-codes');

const app = express();

// Trust proxy (important for rate limiting behind reverse proxies)
// Use 1 to trust first proxy, or true to trust all proxies (be careful with this)
// Use 'loopback' to trust loopback addresses (localhost, 127.0.0.1, ::1)
app.set('trust proxy', process.env.NODE_ENV === 'production' ? 1 : 'loopback');

// Security middleware
app.use(helmet());
app.use(mongoSanitize());
app.use(xss());
app.use(hpp({ whitelist: ['skills'] }));

// Compression middleware
app.use(compression());

// CORS configuration
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://your-frontend-domain.com'] 
    : ['http://localhost:3000'],
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Rate limiting
app.use('/api', apiLimiter);

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(StatusCodes.OK).json({
    status: 'success',
    message: 'User Management Service is running'
  });
});

// Handle undefined routes
app.all('*', (req, res, next) => {
  next(new APIError(`Can't find ${req.originalUrl} on this server!`, StatusCodes.NOT_FOUND));
});

// Global error handling middleware
app.use((err, req, res, next) => {
  err.statusCode = err.statusCode || StatusCodes.INTERNAL_SERVER_ERROR;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    console.error('Error 💥:', err);
  }

  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

module.exports = app;
