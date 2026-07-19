const jwt = require('jsonwebtoken');
const User = require('../models/User');
const mongoose = require('mongoose');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];

      if (!token || token === 'null' || token === 'undefined') {
        return res.status(401).json({ status: 'error', message: 'Not authorized, token invalid' });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // SAFETY CHECK: Ensure the ID in the token is a valid MongoDB ObjectId
      // This prevents the "Cast to ObjectId failed" error if an old token with "ADM-001" is sent
      if (!mongoose.Types.ObjectId.isValid(decoded.id)) {
         return res.status(401).json({ status: 'error', message: 'Invalid token format. Please log in again.' });
      }

      req.user = await User.findById(decoded.id).select('-password'); 

      if (!req.user) {
        return res.status(401).json({ status: 'error', message: 'Not authorized, user not found' });
      }

      // Fire-and-forget session heartbeat to keep user online
      const Session = require('../models/Session');
      Session.updateOne(
        { userId: req.user.id },
        { $set: { lastActivity: new Date(), createdAt: new Date(), token } },
        { upsert: true }
      ).catch(() => {});

      next();
    } catch (error) {
      console.error("Auth Middleware Error:", error.message);
      return res.status(401).json({ status: 'error', message: 'Not authorized, token failed' });
    }
  } else {
    return res.status(401).json({ status: 'error', message: 'Not authorized, no token' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ 
        status: 'error', 
        message: `User role ${req.user ? req.user.role : 'unknown'} is not authorized to access this route` 
      });
    }
    next();
  };
};

module.exports = { protect, authorize };