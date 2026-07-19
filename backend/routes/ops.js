const express = require('express');
const router = express.Router();
const Shift = require('../models/Shift');
const Log = require('../models/Log');
const Disaster = require('../models/Disaster');
const Hazard = require('../models/Hazard');
const mongoose = require('mongoose');

// Shifts
// Note: Route path here depends on how it is mounted. 
// In server.js: app.use('/api', opsRoutes); which mounts at /api.
// So /shifts matches /api/shifts. Correct.

router.get('/shifts', async (req, res) => {
  try {
    const shifts = await Shift.find();
    res.json({ data: shifts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/shifts/update', async (req, res) => {
  try {
    const { userId, date, type } = req.body;
    // Find if shift exists for user and date
    let shift = await Shift.findOne({ userId, date });
    if (shift) {
        if (type === null) {
            // Remove shift
            await Shift.deleteOne({ _id: shift._id });
            res.json({ data: null });
        } else {
            shift.type = type;
            await shift.save();
            res.json({ data: shift });
        }
    } else if (type !== null) {
        // Create new shift
        shift = new Shift(req.body);
        if (!shift.id) shift.id = new mongoose.Types.ObjectId().toString();
        await shift.save();
        res.json({ data: shift });
    } else {
        res.json({ data: null });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/shifts/publish', async (req, res) => {
    res.json({ status: 'success' });
});

// Logs
router.get('/logs', async (req, res) => {
  try {
    const logs = await Log.find().sort({ timestamp: -1 }).limit(100);
    res.json({ data: logs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Disasters
router.get('/disasters', async (req, res) => {
  try {
    const disasters = await Disaster.find();
    res.json({ data: disasters });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Hazards
router.get('/hazards', async (req, res) => {
  try {
    const hazards = await Hazard.find();
    res.json({ data: hazards });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
