const pool = require('../config/database');

class Course {
  // Create a new course
  static async create(courseData) {
    const { title, description, instructor_id, file_path } = courseData;
    const [result] = await pool.execute(
      'INSERT INTO courses (title, description, instructor_id, file_path) VALUES (?, ?, ?, ?)',
      [title, description, instructor_id, file_path]
    );
    return result.insertId;
  }

  // Find course by ID
  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT c.*, u.name as instructor_name FROM courses c JOIN users u ON c.instructor_id = u.id WHERE c.id = ?',
      [id]
    );
    return rows[0];
  }

  // Get all courses
  static async findAll() {
    const [rows] = await pool.execute(
      'SELECT c.*, u.name as instructor_name FROM courses c JOIN users u ON c.instructor_id = u.id'
    );
    return rows;
  }

  // Get courses by instructor
  static async findByInstructor(instructorId) {
    const [rows] = await pool.execute(
      'SELECT c.*, u.name as instructor_name FROM courses c JOIN users u ON c.instructor_id = u.id WHERE c.instructor_id = ?',
      [instructorId]
    );
    return rows;
  }

  // Update course
  static async update(id, courseData) {
    const { title, description, file_path } = courseData;
    const [result] = await pool.execute(
      'UPDATE courses SET title = ?, description = ?, file_path = ? WHERE id = ?',
      [title, description, file_path, id]
    );
    return result.affectedRows > 0;
  }

  // Delete course
  static async delete(id) {
    const [result] = await pool.execute('DELETE FROM courses WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Course;