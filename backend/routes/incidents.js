const express = require('express');
const router = express.Router();
const Incident = require('../models/Incident');
const mongoose = require('mongoose');
const { authenticateToken } = require('../middleware/auth');

router.use(authenticateToken); // Protect all incident routes

router.get('/', async (req, res) => {
  try {
    const incidents = await Incident.find();
    res.json({ data: incidents });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const incident = new Incident(req.body);
    if (!incident.id) incident.id = new mongoose.Types.ObjectId().toString();
    if (!incident.timestamp) incident.timestamp = new Date();
    
    await incident.save();
    
    if (req.io) {
        req.io.emit('incident_update', incident);
    }
    
    res.json({ data: incident });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const incident = await Incident.findOneAndUpdate({ id: req.params.id }, { status }, { new: true });
    
    if (req.io) {
        req.io.emit('incident_update', incident);
    }

    res.json({ data: incident });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id/assign', async (req, res) => {
  try {
    const { unitId } = req.body;
    const incident = await Incident.findOneAndUpdate({ id: req.params.id }, { assignedUnit: unitId }, { new: true });
    
    if (req.io) {
        req.io.emit('incident_update', incident);
    }

    res.json({ data: incident });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const updateData = req.body;
    // We update by "id" field (custom string), not MongoDB "_id", based on existing code logic.
    // Try to find by id or _id depending on how it was passed.
    let query = { id: req.params.id };
    if (mongoose.Types.ObjectId.isValid(req.params.id)) {
        query = { $or: [{ id: req.params.id }, { _id: req.params.id }] };
    }

    const incident = await Incident.findOneAndUpdate(query, updateData, { new: true });
    if (!incident) return res.status(404).json({ message: 'Incident not found' });
    
    if (req.io) {
        req.io.emit('incident_update', incident);
    }
    
    res.json({ data: incident });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
