const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  userId: { type: String, required: true }, // Recipient ID
  type: { type: String, required: true, enum: ['ROSTER', 'DISASTER', 'EMERGENCY', 'SYSTEM', 'UPDATE', 'RESOLVED', 'ALERT', 'INFO'] },
  title: { type: String, required: true },
  message: { type: String, required: true },
  timestamp: { type: String, required: true },
  read: { type: Boolean, default: false },
  targetRoute: { type: String } // e.g., '/shifts', '/map'
}, { timestamps: true });

notificationSchema.index({ userId: 1, read: 1 });
notificationSchema.index({ timestamp: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
