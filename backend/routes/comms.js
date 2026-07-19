const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const mongoose = require('mongoose');

router.get('/:unitId', async (req, res) => {
  try {
    const messages = await Message.find({ unitId: req.params.unitId }).sort({ timestamp: 1 });
    res.json({ data: messages });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/send', async (req, res) => {
  try {
    const message = new Message(req.body);
    if (!message.id) message.id = new mongoose.Types.ObjectId().toString();
    if (!message.timestamp) message.timestamp = new Date();
    await message.save();
    
    // Emit real-time event
    if (req.io) {
      req.io.emit('message', message);
    }

    res.json({ data: message });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
