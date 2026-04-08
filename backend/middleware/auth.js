const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');

// Middleware to authenticate JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      logger.warn('Access attempt without token');
      return res.status(401).json({ message: 'Access token required' });
    }

    jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
      if (err) {
        logger.warn('Invalid token attempt');
        return res.status(403).json({ message: 'Invalid token' });
      }

      // Get user details from database
      const user = await User.findById(decoded.id);
      if (!user) {
        logger.warn('Token for non-existent user');
        return res.status(401).json({ message: 'User not found' });
      }

      req.user = user;
      next();
    });
  } catch (error) {
    logger.error('Authentication error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Middleware to check if user is instructor
const requireInstructor = (req, res, next) => {
  if (req.user.role !== 'instructor') {
    logger.warn(`Non-instructor ${req.user.id} attempted instructor action`);
    return res.status(403).json({ message: 'Instructor access required' });
  }
  next();
};

// Middleware to check if user is student
const requireStudent = (req, res, next) => {
  if (req.user.role !== 'student') {
    logger.warn(`Non-student ${req.user.id} attempted student action`);
    return res.status(403).json({ message: 'Student access required' });
  }
  next();
};

module.exports = {
  authenticateToken,
  requireInstructor,
  requireStudent
};