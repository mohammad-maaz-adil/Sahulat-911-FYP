const mongoose = require('mongoose');

const infrastructureNodeSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['HOSPITAL', 'POLICE_STATION', 'FIRE_STATION'] },
  coordinates: { type: [Number], required: true },
  capability: { type: String },
  availability: { type: String, enum: ['HIGH', 'MEDIUM', 'FULL'] },
}, { timestamps: true });

module.exports = mongoose.model('InfrastructureNode', infrastructureNodeSchema);
