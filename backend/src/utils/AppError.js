'use strict';

/**
 * Operational error with an attached HTTP status code.
 * Thrown by services/controllers and translated to a consistent
 * response shape by the global error handler.
 */
class AppError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message = 'Bad request') {
    return new AppError(400, message);
  }

  static unauthorized(message = 'Unauthorized') {
    return new AppError(401, message);
  }

  static forbidden(message = 'Forbidden') {
    return new AppError(403, message);
  }

  static notFound(message = 'Not found') {
    return new AppError(404, message);
  }

  static unprocessable(message = 'Unprocessable entity') {
    return new AppError(422, message);
  }

  static conflict(message = 'Conflict') {
    return new AppError(409, message);
  }
}

module.exports = AppError;
