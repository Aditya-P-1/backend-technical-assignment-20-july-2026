'use strict';

/**
 * Consistent response envelope used across every endpoint:
 *   { success: true/false, data: {}, error: 'message' }
 */

function success(res, data = {}, statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
    error: null,
  });
}

function failure(res, statusCode = 400, error = 'Something went wrong') {
  return res.status(statusCode).json({
    success: false,
    data: null,
    error,
  });
}

module.exports = { success, failure };
