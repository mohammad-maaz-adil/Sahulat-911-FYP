const mongoose = require('mongoose');

const safeJourneySchema = new mongoose.Schema({
  userId: { type: String, required: true },
  userPhone: { type: String, required: true },
  userName: { type: String, required: true },
  destination: { type: String, required: true },
  startTime: { type: Date, default: Date.now },
  expectedEndTime: { type: Date, required: true },
  status: { type: String, enum: ['ACTIVE', 'COMPLETED', 'SOS_TRIGGERED'], default: 'ACTIVE' },
  currentLocation: {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
  },
  incidentId: { type: String }, // Links to the triggered Incident
  lastUpdated: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('SafeJourney', safeJourneySchema);
