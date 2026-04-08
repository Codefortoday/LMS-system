const { validationResult } = require('express-validator');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const logger = require('../utils/logger');
const path = require('path');
const fs = require('fs');

// Create a new course (Instructor only)
const createCourse = async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      logger.warn('Course creation validation failed:', errors.array());
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { title, description } = req.body;
    const instructorId = req.user.id;

    let filePath = null;

    // Handle file upload
    if (req.file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(req.file.mimetype)) {
        logger.warn(`Invalid file type uploaded: ${req.file.mimetype}`);
        return res.status(400).json({ message: 'Invalid file type. Only PDF and DOC files are allowed.' });
      }

      // Validate file size (max 10MB)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (req.file.size > maxSize) {
        logger.warn(`File too large: ${req.file.size} bytes`);
        return res.status(400).json({ message: 'File too large. Maximum size is 10MB.' });
      }

      // Store relative path for downloads to work correctly
      filePath = `/uploads/${req.file.filename}`;
    }

    // Create course
    const courseId = await Course.create({
      title,
      description,
      instructor_id: instructorId,
      file_path: filePath
    });

    logger.info(`Course created: ${title} by instructor ${instructorId} (ID: ${courseId})`);

    res.status(201).json({
      message: 'Course created successfully',
      courseId
    });
  } catch (error) {
    logger.error('Create course error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get all courses
const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.findAll();
    res.json({ courses });
  } catch (error) {
    logger.error('Get all courses error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get course by ID
const getCourseById = async (req, res) => {
  try {
    const courseId = req.params.id;
    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    res.json({ course });
  } catch (error) {
    logger.error('Get course by ID error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Get courses by instructor
const getCoursesByInstructor = async (req, res) => {
  try {
    const instructorId = req.user.id;
    const courses = await Course.findByInstructor(instructorId);
    res.json({ courses });
  } catch (error) {
    logger.error('Get courses by instructor error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Update course (Instructor only)
const updateCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    const instructorId = req.user.id;

    // Check if course exists and belongs to instructor
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (course.instructor_id !== instructorId) {
      logger.warn(`Instructor ${instructorId} attempted to update course ${courseId} owned by ${course.instructor_id}`);
      return res.status(403).json({ message: 'You can only update your own courses' });
    }

    const { title, description } = req.body;
    let filePath = course.file_path;

    // Handle file upload
    if (req.file) {
      // Validate file type
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(req.file.mimetype)) {
        return res.status(400).json({ message: 'Invalid file type. Only PDF and DOC files are allowed.' });
      }

      // Validate file size
      const maxSize = 10 * 1024 * 1024;
      if (req.file.size > maxSize) {
        return res.status(400).json({ message: 'File too large. Maximum size is 10MB.' });
      }

      // Delete old file if exists
      if (course.file_path) {
        const oldFileAbsPath = path.join(__dirname, '..', course.file_path);
        if (fs.existsSync(oldFileAbsPath)) {
          fs.unlinkSync(oldFileAbsPath);
        }
      }

      // Store relative path for downloads to work correctly
      filePath = `/uploads/${req.file.filename}`;
    }

    // Update course
    const updated = await Course.update(courseId, {
      title: title || course.title,
      description: description || course.description,
      file_path: filePath
    });

    if (updated) {
      logger.info(`Course updated: ${courseId} by instructor ${instructorId}`);
      res.json({ message: 'Course updated successfully' });
    } else {
      res.status(404).json({ message: 'Course not found' });
    }
  } catch (error) {
    logger.error('Update course error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete course (Instructor only)
const deleteCourse = async (req, res) => {
  try {
    const courseId = req.params.id;
    const instructorId = req.user.id;

    // Check if course exists and belongs to instructor
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    if (course.instructor_id !== instructorId) {
      logger.warn(`Instructor ${instructorId} attempted to delete course ${courseId} owned by ${course.instructor_id}`);
      return res.status(403).json({ message: 'You can only delete your own courses' });
    }

    // Delete file if exists
    if (course.file_path) {
      const fileAbsPath = path.join(__dirname, '..', course.file_path);
      if (fs.existsSync(fileAbsPath)) {
        fs.unlinkSync(fileAbsPath);
      }
    }

    // Delete course
    const deleted = await Course.delete(courseId);

    if (deleted) {
      logger.info(`Course deleted: ${courseId} by instructor ${instructorId}`);
      res.json({ message: 'Course deleted successfully' });
    } else {
      res.status(404).json({ message: 'Course not found' });
    }
  } catch (error) {
    logger.error('Delete course error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  createCourse,
  getAllCourses,
  getCourseById,
  getCoursesByInstructor,
  updateCourse,
  deleteCourse
};