'use strict';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const userRepository = require('../repositories/userRepository');

/**
 * Sign a JWT whose payload includes the user id, role, and issued-at time.
 */
function signToken(user) {
  const payload = {
    sub: user.id,
    role: user.role,
    iat: Math.floor(Date.now() / 1000),
  };
  return jwt.sign(payload, env.jwt.secret, { expiresIn: env.jwt.expiresIn });
}

const authService = {
  /**
   * Validate credentials and return a signed JWT + safe user object.
   * Returns a generic 401 without revealing which field was wrong.
   */
  async login({ email, password }) {
    const user = await userRepository.findByEmail(email);

    // Compare against a dummy hash when the user is missing so response
    // timing does not leak whether the email exists.
    const hash = user
      ? user.password_hash
      : '$2a$10$abcdefghijklmnopqrstuv0123456789012345678901234567890ab';

    const passwordMatches = await bcrypt.compare(password, hash);

    if (!user || !passwordMatches) {
      throw AppError.unauthorized('Invalid email or password');
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    return { token: signToken(safeUser), user: safeUser };
  },

  verifyToken(token) {
    try {
      return jwt.verify(token, env.jwt.secret);
    } catch (err) {
      throw AppError.unauthorized('Invalid or expired token');
    }
  },
};

module.exports = authService;
