const AuditLog = require('../models/AuditLog');

/**
 * Records an audit log entry.
 * Never logs passwords, tokens, or other secrets.
 *
 * @param {Object} options
 * @param {string}  options.action       - e.g. 'CREATE', 'UPDATE', 'DELETE', 'LOGIN'
 * @param {string}  options.entity       - Model name, e.g. 'Student'
 * @param {*}       options.entityId     - ObjectId of the affected document
 * @param {string}  options.description  - Human-readable description
 * @param {Object}  options.performedBy  - User document (must have _id, name, email)
 * @param {string}  options.ipAddress    - Request IP
 * @param {Object}  options.metadata     - Extra safe info (no passwords/tokens)
 * @param {string}  options.status       - 'success' | 'failure'
 */
const createAuditLog = async ({
  action,
  entity,
  entityId = null,
  description = '',
  performedBy,
  ipAddress = null,
  metadata = {},
  status = 'success',
}) => {
  try {
    // Strip any accidental sensitive keys from metadata
    const safeMetadata = { ...metadata };
    const sensitiveKeys = ['password', 'passwordHash', 'token', 'secret', 'hash'];
    sensitiveKeys.forEach((k) => delete safeMetadata[k]);

    await AuditLog.create({
      action,
      entity,
      entityId,
      description,
      performedBy: performedBy?._id || performedBy,
      performedByName: performedBy?.name || 'System',
      performedByEmail: performedBy?.email || '',
      ipAddress,
      metadata: safeMetadata,
      status,
    });
  } catch (err) {
    // Audit logging failures must never crash the main request
    console.error('Audit log write failed:', err.message);
  }
};

module.exports = { createAuditLog };
