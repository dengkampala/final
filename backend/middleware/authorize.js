const { sendError } = require('../utils/apiResponse');

/**
 * Role-based authorization middleware factory.
 * Usage: authorize('admin') or authorize('admin', 'student')
 *
 * This uses the role stored in the database (via authenticate middleware),
 * NOT anything supplied by the client.
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, { statusCode: 401, message: 'Authentication required.' });
    }

    if (!roles.includes(req.user.role)) {
      return sendError(res, {
        statusCode: 403,
        message: `Access denied. This resource requires one of the following roles: ${roles.join(', ')}.`,
      });
    }

    next();
  };
};

/**
 * Ensures the requesting user can only access their own student record.
 * Admins can access any record.
 * Students can only access their own.
 *
 * @param {string} paramName - The route param holding the student's user ID or studentId
 */
const authorizeOwnerOrAdmin = (paramName = 'id') => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, { statusCode: 401, message: 'Authentication required.' });
    }

    if (req.user.role === 'admin') {
      return next();
    }

    // For students: they may only access resources tied to their own account
    const requestedId = req.params[paramName];
    const userId = req.user._id.toString();

    // Check against user's own ID or their linked student profile
    const studentProfileId = req.user.studentProfile?.toString();

    if (requestedId !== userId && requestedId !== studentProfileId) {
      return sendError(res, {
        statusCode: 403,
        message: 'Access denied. You can only access your own records.',
      });
    }

    next();
  };
};

module.exports = { authorize, authorizeOwnerOrAdmin };
