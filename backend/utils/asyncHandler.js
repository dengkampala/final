/**
 * Wraps an async route handler and passes any thrown errors to Express's
 * next() function, avoiding try/catch boilerplate in controllers.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
