const mongoose = require('mongoose');
const crypto = require('crypto');

const passwordResetTokenSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tokenHash: {
      type: String,
      required: true,
      select: false,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    used: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Automatically remove expired tokens via TTL index
passwordResetTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
passwordResetTokenSchema.index({ user: 1 });

// Generate a secure token and return both the plain token (to send) and the hash (to store)
passwordResetTokenSchema.statics.generateToken = function () {
  const plainToken = crypto.randomBytes(32).toString('hex');
  const hash = crypto.createHash('sha256').update(plainToken).digest('hex');
  return { plainToken, hash };
};

// Verify a plain token against stored hash
passwordResetTokenSchema.methods.verifyToken = function (plainToken) {
  const hash = crypto.createHash('sha256').update(plainToken).digest('hex');
  return hash === this.tokenHash;
};

module.exports = mongoose.model('PasswordResetToken', passwordResetTokenSchema);
