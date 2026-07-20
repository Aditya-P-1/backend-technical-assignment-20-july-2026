'use strict';

const AppError = require('../utils/AppError');

/**
 * Restrict a route to one or more roles. Assumes `authenticate` ran first.
 */
module.exports = function authorize(...roles) {
  return function (req, res, next) {
    if (!req.user) {
      return next(AppError.unauthorized('Authentication required'));
    }
    if (roles.length && !roles.includes(req.user.role)) {
      return next(AppError.forbidden('You do not have permission to perform this action'));
    }
    return next();
  };
};
