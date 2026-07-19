const express = require('express');
const router = express.Router();
const Unit = require('../models/Unit');
const mongoose = require('mongoose');

router.get('/', async (req, res) => {
  try {
    const units = await Unit.find();
    res.json({ data: units });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/add', async (req, res) => {
  try {
    const unit = new Unit(req.body);
    if (!unit.id) unit.id = new mongoose.Types.ObjectId().toString();
    await unit.save();
    res.json({ data: unit });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const unit = await Unit.findOneAndUpdate({ id: req.params.id }, { status }, { new: true });
    res.json({ data: unit });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
