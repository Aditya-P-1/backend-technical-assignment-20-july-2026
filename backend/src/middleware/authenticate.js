'use strict';

const authService = require('../services/authService');
const AppError = require('../utils/AppError');

/**
 * Verify the Bearer JWT and attach `req.user = { id, role }`.
 */
module.exports = function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(AppError.unauthorized('Missing or malformed Authorization header'));
  }

  try {
    const decoded = authService.verifyToken(token);
    req.user = { id: decoded.sub, role: decoded.role, iat: decoded.iat };
    return next();
  } catch (err) {
    return next(err);
  }
};
