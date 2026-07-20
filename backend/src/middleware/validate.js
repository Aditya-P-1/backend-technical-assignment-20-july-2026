'use strict';

const AppError = require('../utils/AppError');

/**
 * Validate a request part (body/query/params) against a Zod schema.
 * On success, replaces the request part with the parsed/coerced value.
 */
module.exports = function validate(schema, part = 'body') {
  return function (req, res, next) {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      const message = result.error.issues
        .map((i) => `${i.path.join('.') || part}: ${i.message}`)
        .join('; ');
      return next(AppError.badRequest(message));
    }
    req[part] = result.data;
    return next();
  };
};
