const express = require('express');
const multer = require('multer');
const path = require('path');
const { body } = require('express-validator');
const {
  createCourse,
  getAllCourses,
  getCourseById,
  getCoursesByInstructor,
  updateCourse,
  deleteCourse
} = require('../controllers/courseController');
const { authenticateToken, requireInstructor } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Create course (Instructor only)
router.post('/', authenticateToken, requireInstructor, upload.single('file'), [
  body('title').trim().isLength({ min: 1 }).withMessage('Title is required'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters long')
], createCourse);

// Get all courses
router.get('/', getAllCourses);

// Get course by ID
router.get('/:id', getCourseById);

// Get courses by instructor (Instructor only)
router.get('/instructor/my-courses', authenticateToken, requireInstructor, getCoursesByInstructor);

// Update course (Instructor only)
router.put('/:id', authenticateToken, requireInstructor, upload.single('file'), [
  body('title').optional().trim().isLength({ min: 1 }).withMessage('Title cannot be empty'),
  body('description').optional().trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters long')
], updateCourse);

// Delete course (Instructor only)
router.delete('/:id', authenticateToken, requireInstructor, deleteCourse);

module.exports = router;