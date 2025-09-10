const express = require('express');
const userRoutes = require('./routes/userRoutes');
const errorMiddleware = require('./middlewares/errorMiddleware');
const helmet = require('helmet');
const cors = require('cors');

const app = express();

// Security headers
app.use(helmet());
// Enable CORS with default settings (adjust for production)
app.use(cors());

// Body parser
app.use(express.json());

// Routes
app.use('/api/users', userRoutes);

// Error handling middleware
app.use(errorMiddleware);

module.exports = app;