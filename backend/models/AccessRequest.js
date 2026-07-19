const mongoose = require('mongoose');

const accessRequestSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  badgeId: { type: String, required: true },
  email: { type: String, required: true },
  department: { type: String, required: true },
  password: { type: String },
  phoneNumber: { type: String },
  cnic: { type: String },
  reason: { type: String },
  status: { type: String, required: true, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING' },
  timestamp: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('AccessRequest', accessRequestSchema);
