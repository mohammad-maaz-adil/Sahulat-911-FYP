const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  timestamp: Date,
  user: String,
  action: String,
  ipAddress: String,
  status: { type: String, enum: ['SUCCESS', 'WARNING', 'ERROR'] },
  details: String,
  device: String,
  browser: String,
  locationContext: String
});

module.exports = mongoose.model('Log', logSchema);
