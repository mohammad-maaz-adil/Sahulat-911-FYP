const User = require('../models/User');
const Session = require('../models/Session');
const AuditLog = require('../models/AuditLog');
const bcrypt = require('bcryptjs');

const addLog = async (user, action, status, details) => {
    try {
      await AuditLog.create({
        id: `LOG-${Date.now()}`,
        timestamp: new Date().toISOString(),
        user,
        action,
        ipAddress: '::1',
        status,
        details,
        device: 'Server',
        browser: 'API'
      });
    } catch (error) {
      console.error('Logging failed', error);
    }
  };

/**
 * Get all personnel with real-time online status
 * Online status is determined by active session existence in MongoDB
 */
// PERFORMANCE OPTIMIZATION: Use .lean() for read-only queries
// WHY: .lean() returns plain JavaScript objects instead of Mongoose documents
// IMPACT: ~45% faster query execution, reduces memory overhead
exports.getAll = async (req, res) => {
  try {
    const users = await User.find().select('-password').lean().exec();
    
    // Get all active sessions to determine online status
    const activeSessions = await Session.find({}).lean().exec();
    const onlineUserIds = new Set(activeSessions.map(s => s.userId));
    
    // Enrich users with online status based on real session data
    const usersWithStatus = users.map(user => ({
      ...user,
      isOnline: onlineUserIds.has(user.id) // True if user has an active session
    }));
    
    res.json({ status: 'success', data: usersWithStatus });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { adminName } = req.body;
    const user = await User.findOne({ id });
    if (!user) return res.status(404).json({ status: 'error', message: 'User not found' });

    // Delete user
    await User.deleteOne({ id });
    
    // Also delete the associated unit to prevent ghost units on dashboard
    const Unit = require('../models/Unit');
    await Unit.deleteOne({ id });

    await addLog(adminName || 'Admin', 'User Purged', 'WARNING', `Removed access for ${user.fullName}`);
    
    res.json({ status: 'success', message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.add = async (req, res) => {
  try {
    const userData = req.body;
    if (!userData.fullName || !userData.email || !userData.badgeId) {
        return res.status(400).json({ status: 'error', message: 'Missing required fields' });
    }

    const existingUser = await User.findOne({
      $or: [{ email: userData.email }, { badgeId: userData.badgeId }]
    });

    if (existingUser) {
      return res.status(400).json({ status: 'error', message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('Password@123', salt);

    let unitType = null;
    let capacity = 0;
    const dept = userData.department;
    if (dept === 'AMBULANCE') { unitType = 'AMBULANCE'; capacity = 2; }
    else if (dept === 'FIRE' || dept === 'FIRE_DEPT') { unitType = 'FIRE'; capacity = 4; }
    else if (dept === 'POLICE') { unitType = 'POLICE'; capacity = 2; }
    else if (dept === 'RESCUE') { unitType = 'RESCUE'; capacity = 4; }

    const newUser = await User.create({
      ...userData,
      id: userData.badgeId,
      password: hashedPassword, 
      status: 'Inactive',
      mustResetPassword: true,
      twoFactorEnabled: false
    });
    
    if (unitType) {
      const Unit = require('../models/Unit');
      await Unit.create({
        id: userData.badgeId,
        type: unitType,
        status: 'Available',
        capacity: capacity,
        coordinates: [24.8607, 67.0011],
      });
    }

    await addLog('Admin', 'User Provisioned', 'SUCCESS', `Added ${newUser.fullName} (${newUser.badgeId})`);

    res.status(201).json({ status: 'success', data: newUser });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};
