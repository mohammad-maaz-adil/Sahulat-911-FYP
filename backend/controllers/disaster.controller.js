const Message = require('../models/Message');
const AuditLog = require('../models/AuditLog');
const Unit = require('../models/Unit');
// FIXED: Added missing imports that were causing the "User is not defined" crash
const User = require('../models/User');
const Notification = require('../models/Notification');
const Disaster = require('../models/Disaster');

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

exports.create = async (req, res) => {
  try {
    const disaster = await Disaster.create({
      id: `DIS-${Date.now()}`,
      ...req.body,
      startTime: new Date().toISOString(),
      status: 'ACTIVE'
    });
    await addLog('Command', 'Disaster Logged', 'SUCCESS', `Registered ${disaster.type} at ${disaster.location}`);
    res.status(201).json({ status: 'success', data: disaster });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.declare = async (req, res) => {
  const { type, location, unitCounts } = req.body; 
  try {
    const availableUnits = await Unit.find({ status: 'Available' }).lean().exec();
    
    if (type === 'DEPLOY') {
        let deployedCount = 0;
        const deployIds = [];

        if (unitCounts) {
            const deployType = (dept, count) => {
                if (!count) return;
                const typeUnits = availableUnits.filter(u => 
                    !deployIds.includes(u.id) && 
                    (u.type.toUpperCase().includes(dept) || (dept === 'FIRE' && u.type.toUpperCase().includes('FIRE')))
                );
                const toDeploy = typeUnits.slice(0, count);
                toDeploy.forEach(u => deployIds.push(u.id));
            };

            deployType('FIRE', parseInt(unitCounts.FIRE) || 0);
            deployType('AMB', parseInt(unitCounts.AMBULANCE) || 0);
            deployType('POLICE', parseInt(unitCounts.POLICE) || 0);
        } else {
            availableUnits.forEach(u => deployIds.push(u.id));
        }

        if (deployIds.length > 0) {
            await Unit.updateMany({ id: { $in: deployIds } }, { status: 'Busy (Active)' });
            
            const alerts = deployIds.map(uid => ({
                id: `MSG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                unitId: uid,
                sender: 'DISPATCH',
                text: `CRITICAL DEPLOYMENT: Immediate response required at ${location || 'Sector Zero'}. Authorization Code: RED-ALPHA.`,
                timestamp: new Date().toISOString(),
                type: 'ALERT'
            }));
            await Message.insertMany(alerts);
            deployedCount = deployIds.length;
        }

        // Now safe to use User because it is imported at the top
        const allUsers = await User.find({ role: { $ne: 'CITIZEN' } }).lean().exec(); 
        const notifs = allUsers.map(u => ({
            id: `NOTIF-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            userId: u.id,
            type: 'EMERGENCY',
            title: 'Emergency Declared',
            message: `Units deployed to ${location || 'Sector Zero'}.`,
            timestamp: new Date().toISOString(),
            read: false,
            targetRoute: '/emergency'
        }));
        if (notifs.length) await Notification.insertMany(notifs);

        await addLog('Command', 'Emergency Declared', 'SUCCESS', `Deployed ${deployedCount} units to ${location}`);
        return res.json({ status: 'success', message: `Emergency Declared. ${deployedCount} units deployed.` });

    } else {
        const unitIds = availableUnits.map(u => u.id); 
        const alerts = unitIds.map(uid => ({
            id: `MSG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            unitId: uid,
            sender: 'DISPATCH',
            text: `STANDBY ALERT: Possible emergency escalation. Maintain readiness.`,
            timestamp: new Date().toISOString(),
            type: 'STATUS'
        }));
        if (alerts.length) await Message.insertMany(alerts);

        const allUsers = await User.find({ role: { $ne: 'CITIZEN' } }).lean().exec();
        const notifs = allUsers.map(u => ({
            id: `NOTIF-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            userId: u.id,
            type: 'DISASTER',
            title: 'Standby Alert',
            message: 'All units to maintain readiness.',
            timestamp: new Date().toISOString(),
            read: false,
            targetRoute: '/emergency'
        }));
        if (notifs.length) await Notification.insertMany(notifs);

        await addLog('Command', 'Standby Alert', 'SUCCESS', `Put ${unitIds.length} units on high alert.`);
        return res.json({ status: 'success', message: 'Standby alert broadcasted.' });
    }
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.deployBatch = async (req, res) => {
  const { unitIds, location, targetId } = req.body;
  try {
    if (!unitIds || unitIds.length === 0) return res.status(400).json({ message: 'No units selected' });

    await Unit.updateMany(
        { id: { $in: unitIds } }, 
        { status: 'Busy (Active)', coverageArea: location, assignedDisasterId: targetId }
    );

    const alerts = unitIds.map(uid => ({
        id: `MSG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        unitId: uid,
        sender: 'DISPATCH',
        text: `DEPLOYMENT ORDER: Proceed to ${location}.`,
        timestamp: new Date().toISOString(),
        type: 'ALERT'
    }));
    await Message.insertMany(alerts);

    await addLog('Command', 'Batch Deployment', 'SUCCESS', `Deployed ${unitIds.length} specific units to ${location}`);
    res.json({ status: 'success', message: 'Units deployed' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.broadcast = async (req, res) => {
  const { message } = req.body;
  try {
    const units = await Unit.find().lean().exec();
    const unitIds = units.map(u => u.id);
    
    // Create the broadcast message for the Communication Chat
    const msgs = unitIds.map(uid => ({
        id: `MSG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        unitId: uid,
        sender: 'DISPATCH',
        text: `BROADCAST: ${message}`,
        timestamp: new Date().toISOString(),
        type: 'TEXT'
    }));
    
    if (msgs.length) await Message.insertMany(msgs);

    // FIXED: Notification logic now works because 'User' and 'Notification' are imported
    const allUsers = await User.find({ role: { $ne: 'CITIZEN' } }).lean().exec();
    const notifs = allUsers.map(u => ({
        id: `NOTIF-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        userId: u.id,
        type: 'DISASTER',
        title: 'Broadcast Message',
        message: message,
        timestamp: new Date().toISOString(),
        read: false,
        targetRoute: '/emergency'
    }));
    if (notifs.length) await Notification.insertMany(notifs);

    await addLog('Command', 'Broadcast Sent', 'SUCCESS', `Message: "${message}"`);

    res.json({ status: 'success', message: 'Broadcast sent' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};