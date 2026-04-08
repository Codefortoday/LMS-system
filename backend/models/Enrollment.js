const pool = require('../config/database');

class Enrollment {
  // Enroll a student in a course
  static async create(enrollmentData) {
    const { student_id, course_id } = enrollmentData;
    const [result] = await pool.execute(
      'INSERT INTO enrollments (student_id, course_id) VALUES (?, ?)',
      [student_id, course_id]
    );
    return result.insertId;
  }

  // Check if student is already enrolled in course
  static async isEnrolled(studentId, courseId) {
    const [rows] = await pool.execute(
      'SELECT * FROM enrollments WHERE student_id = ? AND course_id = ?',
      [studentId, courseId]
    );
    return rows.length > 0;
  }

  // Get enrollments by student
  static async findByStudent(studentId) {
    const [rows] = await pool.execute(
      `SELECT e.*, c.title, c.description, u.name as instructor_name
       FROM enrollments e
       JOIN courses c ON e.course_id = c.id
       JOIN users u ON c.instructor_id = u.id
       WHERE e.student_id = ?`,
      [studentId]
    );
    return rows;
  }

  // Get enrollments by course
  static async findByCourse(courseId) {
    const [rows] = await pool.execute(
      `SELECT e.*, u.name as student_name, u.email as student_email
       FROM enrollments e
       JOIN users u ON e.student_id = u.id
       WHERE e.course_id = ?`,
      [courseId]
    );
    return rows;
  }

  // Unenroll student from course
  static async delete(studentId, courseId) {
    const [result] = await pool.execute(
      'DELETE FROM enrollments WHERE student_id = ? AND course_id = ?',
      [studentId, courseId]
    );
    return result.affectedRows > 0;
  }
}

module.exports = Enrollment;