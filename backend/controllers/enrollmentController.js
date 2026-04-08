const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const logger = require('../utils/logger');

// Enroll in a course (Student only)
const enrollInCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    const studentId = req.user.id;

    // Check if course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Check if instructor is trying to enroll in their own course
    if (course.instructor_id === studentId) {
      logger.warn(`Instructor ${studentId} attempted to enroll in their own course ${courseId}`);
      return res.status(400).json({ message: 'Instructors cannot enroll in their own courses' });
    }

    // Check if student is already enrolled
    const isEnrolled = await Enrollment.isEnrolled(studentId, courseId);
    if (isEnrolled) {
      logger.warn(`Student ${studentId} attempted to enroll in course ${courseId} again`);
      return res.status(400).json({ message: 'Already enrolled in this course' });
    }

    // Enroll student
    const enrollmentId = await Enrollment.create({
      student_id: studentId,
      course_id: courseId
    });

    logger.info(`Student ${studentId} enrolled in course ${courseId} (Enrollment ID: ${enrollmentId})`);

    res.status(201).json({
      message: 'Successfully enrolled in the course',
      enrollmentId
    });
  } catch (error) {
    logger.error('Enroll in course error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get enrolled courses for current user
const getMyCourses = async (req, res) => {
  try {
    const userId = req.user.id;
    const enrollments = await Enrollment.findByStudent(userId);

    res.json({
      courses: enrollments.map(enrollment => ({
        id: enrollment.course_id,
        title: enrollment.title,
        description: enrollment.description,
        instructor_name: enrollment.instructor_name,
        enrolled_at: enrollment.created_at
      }))
    });
  } catch (error) {
    logger.error('Get my courses error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get students enrolled in a course (Instructor only)
const getEnrolledStudents = async (req, res) => {
  try {
    const courseId = req.params.id;
    const instructorId = req.user.id;

    // Check if course exists and belongs to instructor
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (course.instructor_id !== instructorId) {
      logger.warn(`Instructor ${instructorId} attempted to view enrollments for course ${courseId} owned by ${course.instructor_id}`);
      return res.status(403).json({ message: 'You can only view enrollments for your own courses' });
    }

    const enrollments = await Enrollment.findByCourse(courseId);

    res.json({
      course: {
        id: course.id,
        title: course.title,
        description: course.description
      },
      students: enrollments.map(enrollment => ({
        id: enrollment.student_id,
        name: enrollment.student_name,
        email: enrollment.student_email,
        enrolled_at: enrollment.created_at
      }))
    });
  } catch (error) {
    logger.error('Get enrolled students error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Unenroll from a course (Student only)
const unenrollFromCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    const studentId = req.user.id;

    // Check if enrolled
    const isEnrolled = await Enrollment.isEnrolled(studentId, courseId);
    if (!isEnrolled) {
      return res.status(400).json({ message: 'Not enrolled in this course' });
    }

    // Unenroll
    const deleted = await Enrollment.delete(studentId, courseId);

    if (deleted) {
      logger.info(`Student ${studentId} unenrolled from course ${courseId}`);
      res.json({ message: 'Successfully unenrolled from the course' });
    } else {
      res.status(404).json({ message: 'Enrollment not found' });
    }
  } catch (error) {
    logger.error('Unenroll from course error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  enrollInCourse,
  getMyCourses,
  getEnrolledStudents,
  unenrollFromCourse
};