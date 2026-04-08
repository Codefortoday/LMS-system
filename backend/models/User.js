const pool = require('../config/database');

class User {
  // Create a new user
  static async create(userData) {
    const { name, email, password, role } = userData;
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, password, role]
    );
    return result.insertId;
  }

  // Find user by email
  static async findByEmail(email) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  }

  // Find user by ID
  static async findById(id) {
    const [rows] = await pool.execute('SELECT id, name, email, role FROM users WHERE id = ?', [id]);
    return rows[0];
  }

  // Get all users (for admin purposes, if needed)
  static async findAll() {
    const [rows] = await pool.execute('SELECT id, name, email, role FROM users');
    return rows;
  }
}

module.exports = User;