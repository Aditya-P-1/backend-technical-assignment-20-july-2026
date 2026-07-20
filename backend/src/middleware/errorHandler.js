'use strict';

const AppError = require('../utils/AppError');
const { failure } = require('../utils/response');
const env = require('../config/env');

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let statusCode = 500;
  let message = 'Internal server error';

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err && err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON payload';
  } else if (err && err.message) {
    // Unexpected error: keep the client message generic, log the detail.
    message = env.isTest || env.nodeEnv === 'development' ? err.message : 'Internal server error';
  }

  if (statusCode >= 500 && !env.isTest) {
    // eslint-disable-next-line no-console
    console.error('[error]', err);
  }

  return failure(res, statusCode, message);
}

function notFoundHandler(req, res) {
  return failure(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
}

module.exports = { errorHandler, notFoundHandler };
