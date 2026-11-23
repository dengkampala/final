const { validationResult } = require('express-validator');
const { sendError } = require('../utils/apiResponse');

/**
 * Reads express-validator results and returns a 422 if validation failed.
 * Place this after your validation chain middlewares.
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((e) => ({
      field: e.path,
      message: e.msg,
    }));
    return sendError(res, {
      statusCode: 422,
      message: 'Validation failed. Please check the provided data.',
      errors: formattedErrors,
    });
  }
  next();
};

module.exports = validateRequest;
