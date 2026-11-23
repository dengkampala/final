/**
 * Password validation utilities.
 * Centralized so rules can be updated in one place.
 */

const PASSWORD_MIN_LENGTH = 8;

const validatePasswordStrength = (password) => {
  const errors = [];
  if (!password || password.length < PASSWORD_MIN_LENGTH) {
    errors.push(`Password must be at least ${PASSWORD_MIN_LENGTH} characters long`);
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  return errors;
};

const isStrongPassword = (password) => {
  return validatePasswordStrength(password).length === 0;
};

module.exports = { validatePasswordStrength, isStrongPassword, PASSWORD_MIN_LENGTH };
