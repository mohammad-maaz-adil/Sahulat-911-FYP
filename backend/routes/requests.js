const express = require('express');
const router = express.Router();
const Request = require('../models/Request');
const mongoose = require('mongoose');

router.get('/pending', async (req, res) => {
  try {
    const requests = await Request.find({ status: 'PENDING' });
    res.json({ data: requests });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/submit', async (req, res) => {
  try {
    const request = new Request(req.body);
    if (!request.id) request.id = new mongoose.Types.ObjectId().toString();
    request.timestamp = new Date();
    await request.save();
    res.json({ data: request });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/:id/process', async (req, res) => {
  try {
    const { status } = req.body;
    const request = await Request.findOneAndUpdate({ id: req.params.id }, { status }, { new: true });
    res.json({ data: request });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
