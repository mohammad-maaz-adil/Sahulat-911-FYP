const mongoose = require('mongoose');

const hazardSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  type: { type: String, required: true },
  location: { type: String, required: true },
  impactRadius: { type: Number },
  evacuationLevel: { type: Number },
}, { timestamps: true });

module.exports = mongoose.model('Hazard', hazardSchema);
