const express = require('express');
const router = express.Router();
const User = require('../models/User');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

router.use(authenticateToken);

router.get('/', async (req, res) => {
  try {
    const users = await User.find({}, '-password');
    res.json({ data: users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/add', authorizeRole(['ADMIN']), async (req, res) => {
  try {
    if (!req.body.badgeId || !req.body.email) {
        return res.status(400).json({ message: 'Missing required fields' });
    }

    const newUser = new User(req.body);
    
    if (!newUser.id) {
        newUser.id = new mongoose.Types.ObjectId().toString();
    }
    
    // Default Password Logic: 'password' and force change
    const plainPassword = 'password';
    newUser.password = await bcrypt.hash(plainPassword, 10);
    newUser.mustResetPassword = true;
    
    await newUser.save();
    
    const userData = newUser.toObject();
    delete userData.password;
    
    res.json({ data: userData });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
