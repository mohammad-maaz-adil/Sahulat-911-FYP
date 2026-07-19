const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');

const JWT_SECRET = process.env.JWT_SECRET || 'secret';

// Email Transporter (Configure with Env Vars)
const transporter = nodemailer.createTransport({
  service: 'gmail', // or configured SMTP
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Login
router.post('/login', async (req, res) => {
  const { adminId, password } = req.body;
  try {
    let user = await User.findOne({ badgeId: adminId });
    if (!user) {
        user = await User.findOne({ email: adminId });
    }

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) { 
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Force password change check
    if (user.mustResetPassword && user.password === await bcrypt.hash('password', 10)) {
        // Just flag it, frontend handles redirection or UI
        // Or should we return an error?
        // Frontend likely checks mustResetPassword
    }

    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '30d' });
    
    const userData = user.toObject();
    delete userData.password;
    delete userData.resetToken;
    delete userData.resetTokenExpiry;

    res.json({ data: userData, token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Logout
router.post('/logout', (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

// Change Password
router.post('/change-password', async (req, res) => {
  const { userId, currentPassword, newPassword } = req.body;
  try {
    const user = await User.findOne({ id: userId });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Incorrect current password' });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({ message: 'New password cannot be the same as the current password' });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.mustResetPassword = false;
    await user.save();

    res.json({ status: 'success', message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update Profile
router.put('/profile', async (req, res) => {
  const { userId, data, callerId } = req.body;
  try {
      let updateData = { ...data };
      delete updateData.id;
      
      // If updating password (need separate route usually, but if frontend sends it here)
      if (updateData.password) {
          updateData.password = await bcrypt.hash(updateData.password, 10);
          updateData.mustResetPassword = false; // Clear flag
      }

      const user = await User.findOneAndUpdate({ id: userId }, updateData, { new: true });
      if (!user) return res.status(404).json({ message: 'User not found' });
      
      const userData = user.toObject();
      delete userData.password;
      
      res.json({ data: userData });
  } catch (err) {
      res.status(500).json({ message: err.message });
  }
});

// Initiate Reset (Forgot Password)
router.post('/initiate-reset', async (req, res) => {
    const { adminId } = req.body; // Logic says adminId, which is badge or email
    try {
        let user = await User.findOne({ badgeId: adminId });
        if (!user) user = await User.findOne({ email: adminId });
        
        if (!user) return res.status(404).json({ message: 'User not found' });

        const code = Math.floor(100000 + Math.random() * 900000).toString();
        user.resetToken = code;
        user.resetTokenExpiry = Date.now() + 3600000; // 1 hour
        await user.save();

        if (process.env.EMAIL_USER) {
            await transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: user.email,
                subject: 'Password Reset Code - Sahulat 911',
                text: `Your password reset code is: ${code}`
            });
        } else {
            console.log(`[DEV] Reset Code for ${user.email}: ${code}`);
        }

        res.json({ status: 'success' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Reset Password (Verify & Change)
router.post('/reset-password', async (req, res) => {
    const { code, newPassword, forcedUserId } = req.body;
    try {
        let query = {};
        if (forcedUserId) {
            // Only allow if user is authenticated and resetting own password OR admin
            // Wait, this route is public for "Forgot Password" usually.
            // If forcedUserId is sent, it implies "Admin Reset" or "Self Reset inside app".
            // If it's inside app, they should use /profile or a protected route.
            // If it's "Forgot Password", they MUST have a code.
            
            // SECURITY FIX: Do not allow arbitrary forcedUserId without token.
            // But this route is public. 
            // So we MUST require a code if user is not authenticated.
            // If authenticated (via header), we can check permissions.
            
            // Check header manually or use middleware on specific conditional path?
            // Easier: If forcedUserId is present, require a valid JWT token in header for ADMIN or SELF.
            
            const authHeader = req.headers['authorization'];
            const token = authHeader && authHeader.split(' ')[1];
            
            if (token) {
                try {
                    const decoded = jwt.verify(token, JWT_SECRET);
                    if (decoded.role !== 'ADMIN' && decoded.id !== forcedUserId) {
                         return res.status(403).json({ message: 'Unauthorized' });
                    }
                    query = { id: forcedUserId };
                } catch (e) {
                    return res.status(401).json({ message: 'Invalid token' });
                }
            } else {
                 return res.status(401).json({ message: 'Authentication required for direct reset' });
            }
        } else {
             query = { resetToken: code, resetTokenExpiry: { $gt: Date.now() } };
        }
        
        const user = await User.findOne(query);
        if (!user) return res.status(400).json({ message: 'Invalid or expired code' });

        user.password = await bcrypt.hash(newPassword, 10);
        user.resetToken = undefined;
        user.resetTokenExpiry = undefined;
        user.mustResetPassword = false;
        await user.save();

        res.json({ status: 'success' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
