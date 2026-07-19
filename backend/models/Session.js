const mongoose = require('mongoose');

/**
 * Session Model
 * Tracks active user sessions for real-time online status
 * Sessions are created on login and removed on logout or expiration
 * 
 * IMPORTANT: The createdAt.expires value (900 seconds = 15 minutes) must match
 * the JWT expiration configured in backend/controllers/auth.controller.js:
 * generateToken() sets JWT expiresIn to '15m'. Keep these synchronized.
 */
const sessionSchema = new mongoose.Schema({
  userId: { 
    type: String, 
    required: true, 
    index: true  // Index for fast lookups
  },
  token: { 
    type: String, 
    required: true, 
    unique: true 
  },
  ipAddress: { 
    type: String 
  },
  userAgent: { 
    type: String 
  },
  lastActivity: { 
    type: Date, 
    default: Date.now,
    index: true  // Index for expiration queries
  },
  createdAt: { 
    type: Date, 
    default: Date.now,
    expires: 900  // Auto-delete after 15 minutes (matches JWT expiration)
  }
});

// Update lastActivity on any activity
sessionSchema.methods.updateActivity = function() {
  this.lastActivity = Date.now();
  return this.save();
};

module.exports = mongoose.model('Session', sessionSchema);
