'use strict';

const { query } = require('../config/mysql');

/**
 * Data access for the MySQL `users` table.
 * All queries are parameterized to prevent SQL injection.
 */
const userRepository = {
  async findByEmail(email) {
    const rows = await query(
      'SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    return rows[0] || null;
  },

  async findById(id) {
    const rows = await query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] || null;
  },

  async create({ name, email, passwordHash, role }) {
    const result = await query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, passwordHash, role]
    );
    return { id: result.insertId, name, email, role };
  },
};

module.exports = userRepository;
