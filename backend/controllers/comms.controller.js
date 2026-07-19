const Message = require('../models/Message');
const socketService = require('../utils/socket');

exports.getHistory = async (req, res) => {
  try {
    const { unitId } = req.params;
    const messages = await Message.find({ unitId }).sort({ timestamp: 1 });
    res.json({ status: 'success', data: messages });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.sendMessage = async (req, res) => {
    try {
      const msg = await Message.create({
        ...req.body,
        id: `MSG-${Date.now()}`
      });

      // Broadcast the message so both app and dashboard get it
      try {
        socketService.getIO().emit('message', msg);
      } catch (ioErr) {
        console.error('Socket emit failed:', ioErr.message);
      }

      res.status(201).json({ status: 'success', data: msg });
    } catch (error) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  };
