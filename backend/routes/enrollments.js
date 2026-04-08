const express = require('express');
const {
  enrollInCourse,
  getMyCourses,
  getEnrolledStudents,
  unenrollFromCourse
} = require('../controllers/enrollmentController');
const { authenticateToken, requireInstructor, requireStudent } = require('../middleware/auth');

const router = express.Router();

// Enroll in course (Student only)
router.post('/:id/enroll', authenticateToken, requireStudent, enrollInCourse);

// Get my enrolled courses
router.get('/my-courses', authenticateToken, getMyCourses);

// Get enrolled students for a course (Instructor only)
router.get('/:id/students', authenticateToken, requireInstructor, getEnrolledStudents);

// Unenroll from course (Student only)
router.delete('/:id/unenroll', authenticateToken, requireStudent, unenrollFromCourse);

module.exports = router;