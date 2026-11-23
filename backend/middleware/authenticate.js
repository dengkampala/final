const { verifyAccessToken } = require('../utils/generateToken');
const User = require('../models/User');
const { sendError } = require('../utils/apiResponse');

/**
 * Verifies the JWT from the Authorization header.
 * Attaches the full user document to req.user on success.
 * The backend NEVER trusts role/id claims from the frontend body or params.
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, { statusCode: 401, message: 'Authentication required. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      return sendError(res, { statusCode: 401, message: 'Authentication token is missing.' });
    }

    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return sendError(res, { statusCode: 401, message: 'Session has expired. Please log in again.' });
      }
      return sendError(res, { statusCode: 401, message: 'Invalid authentication token.' });
    }

    // Fetch fresh user from DB — never rely solely on token payload for role
    const user = await User.findById(decoded.id).select('+passwordHash').lean();
    if (!user) {
      return sendError(res, { statusCode: 401, message: 'User no longer exists.' });
    }

    if (!user.isActive) {
      return sendError(res, { statusCode: 401, message: 'Account is deactivated. Contact an administrator.' });
    }

    // Check if password was changed after token was issued
    if (user.passwordChangedAt) {
      const changedAt = Math.floor(new Date(user.passwordChangedAt).getTime() / 1000);
      if (decoded.iat < changedAt) {
        return sendError(res, {
          statusCode: 401,
          message: 'Password was recently changed. Please log in again.',
        });
      }
    }

    // Remove hash before attaching to request — never expose it downstream
    delete user.passwordHash;
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = authenticate;
