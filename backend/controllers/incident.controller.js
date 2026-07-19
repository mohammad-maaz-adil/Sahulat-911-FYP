const Incident = require('../models/Incident');
const Unit = require('../models/Unit');
const User = require('../models/User');
const SafeJourney = require('../models/SafeJourney');
const AuditLog = require('../models/AuditLog');
const socketService = require('../utils/socket');
const { createNotification } = require('./notification.controller');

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

// Helper: Find user ID by phone number (for creating notifications)
const findUserIdByPhone = async (phone) => {
  try {
    const user = await User.findOne({ phoneNumber: phone }).select('id').lean();
    return user ? user.id : null;
  } catch {
    return null;
  }
};

exports.getAll = async (req, res) => {
  try {
    const incidents = await Incident.find()
      .sort({ timestamp: -1 })
      .lean()
      .exec();
    res.json({ status: 'success', data: incidents });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.getUserIncidents = async (req, res) => {
  try {
    const { phone } = req.params;
    const incidents = await Incident.find({ reporterPhone: phone })
      .sort({ timestamp: -1 })
      .lean()
      .exec();
    res.json({ status: 'success', data: incidents });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.getResolved = async (req, res) => {
  try {
    const incidents = await Incident.find({ status: { $in: ['REQUEST_COMPLETED', 'REQUEST_CLOSED'] } })
      .sort({ timestamp: -1 })
      .lean()
      .exec();
    res.json({ status: 'success', data: incidents });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.create = async (req, res) => {
  try {
    const incidentData = req.body;
    const initialStatus = 'REQUEST_SUBMITTED';
    const timestamp = new Date().toISOString();

    const newIncident = await Incident.create({
      ...incidentData,
      id: incidentData.id || `INC-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 10000)}`,
      timestamp,
      status: initialStatus,
      severity: incidentData.severity || 'LOW',
      description: incidentData.description || 'No description provided.',
      coordinates: incidentData.coordinates || [24.8607, 67.0011],
      timeline: [{
        state: 'REQUEST_SUBMITTED',
        done: true,
        current: true,
        timestamp
      }]
    });

    if (newIncident.assignedUnit) {
      await Unit.findOneAndUpdate({ id: newIncident.assignedUnit }, { status: 'Busy (Active)' });
      
      // Sync with User
      await User.findOneAndUpdate({ id: newIncident.assignedUnit }, { status: 'Busy (Active)' });
      
      // Force mobile app to go to active mission view
      try {
        socketService.getIO().emit('unitStatusChanged', { id: newIncident.assignedUnit, status: 'Busy (Active)' });
        socketService.getIO().emit('unitAssigned', newIncident);
      } catch (err) { console.error('Socket emit failed', err); }
      
      // Auto-create notification for the assigned personnel
      const userId = await findUserIdByPhone((await User.findOne({ id: newIncident.assignedUnit }))?.phoneNumber);
      if (userId) {
        await createNotification({
          userId,
          type: 'SYSTEM',
          title: 'Mission Assigned',
          message: `You have been dispatched to Incident ${newIncident.id}. Check your active mission screen.`,
          targetRoute: '/home',
        });
      }
    }

    await addLog('Dispatch', 'Incident Created', 'SUCCESS', `ID: ${newIncident.id} | Loc: ${newIncident.location}`);
    
    // EMIT REAL TIME EVENT TO ADMINS
    try {
      socketService.getIO().emit('incidentCreated', newIncident);
    } catch(err) { console.error('Socket emit failed', err); }

    // AUTO-CREATE NOTIFICATION for the reporter
    if (newIncident.reporterPhone) {
      const userId = await findUserIdByPhone(newIncident.reporterPhone);
      if (userId) {
        await createNotification({
          userId,
          type: 'EMERGENCY',
          title: 'Emergency Reported',
          message: `Your ${newIncident.type || 'emergency'} report (${newIncident.id}) has been submitted. Responders are being dispatched.`,
          targetRoute: '/reports',
        });
      }
    }

    res.status(201).json({ status: 'success', data: newIncident });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const incident = await Incident.findOne({ id });
    if (!incident) return res.status(404).json({ status: 'error', message: 'Incident not found' });

    incident.status = status;
    
    // Update timeline
    incident.timeline.forEach(t => t.current = false);
    incident.timeline.push({
      state: status,
      done: true,
      current: true,
      timestamp: new Date().toISOString()
    });

    await incident.save();

    // If the incident is resolved, closed, or cancelled, free up the personnel and unit
    if (['REQUEST_COMPLETED', 'REQUEST_CLOSED', 'CANCELLED'].includes(status)) {
        if (incident.assignedUnit) {
            const personnel = await User.findOne({ id: incident.assignedUnit });
            if (personnel) {
                personnel.status = 'Inactive'; // Back to not busy
                await personnel.save();
            }
            const unit = await Unit.findOne({ id: incident.assignedUnit });
            if (unit) {
                unit.status = 'Available';
                await unit.save();
            }
        }
        
        // Complete any linked Safe Journey
        const linkedJourney = await SafeJourney.findOneAndUpdate(
            { incidentId: id },
            { status: 'COMPLETED' },
            { new: true }
        );
        if (linkedJourney) {
          try { socketService.getIO().emit('safeJourneyCompleted', linkedJourney); } catch(e) {}
        }
    }

    // EMIT REAL TIME EVENT TO USER AND ADMINS
    try {
      socketService.getIO().emit('incidentUpdated', incident);
      socketService.getIO().to(`user_${incident.reporterPhone}`).emit('incidentStatusChanged', incident);
    } catch(err) { console.error('Socket emit failed', err); }

    // AUTO-CREATE NOTIFICATION for the reporter
    if (incident.reporterPhone) {
      const userId = await findUserIdByPhone(incident.reporterPhone);
      if (userId) {
        const statusLabels = {
          'REQUEST_RECEIVED': 'Your report has been received by dispatch',
          'UNIT_ASSIGNED': 'A rescue unit has been assigned to your emergency',
          'UNIT_DISPATCHED': 'Emergency unit has been dispatched to your location',
          'UNIT_EN_ROUTE': 'Emergency unit is en route to you',
          'UNIT_ARRIVED': 'Emergency unit has arrived at your location',
          'ASSISTANCE_IN_PROGRESS': 'Assistance is in progress',
          'REQUEST_COMPLETED': 'Your emergency has been resolved',
          'REQUEST_CLOSED': 'Your emergency report has been closed',
        };
        const notifType = ['REQUEST_COMPLETED', 'REQUEST_CLOSED'].includes(status) ? 'RESOLVED' : 'UPDATE';
        await createNotification({
          userId,
          type: notifType,
          title: `Incident ${id} — Status Update`,
          message: statusLabels[status] || `Status updated to: ${status.replace(/_/g, ' ')}`,
          targetRoute: '/reports',
        });
      }
    }

    res.json({ status: 'success', data: incident });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.assignUnit = async (req, res) => {
  try {
    const { id } = req.params;
    const { unitId } = req.body;
    
    const incident = await Incident.findOne({ id });
    if (!incident) return res.status(404).json({ status: 'error', message: 'Incident not found' });

    incident.assignedUnit = unitId;
    incident.status = 'UNIT_EN_ROUTE';

    incident.timeline.forEach(t => t.current = false);
    incident.timeline.push({
      state: 'UNIT_EN_ROUTE',
      done: true,
      current: true,
      timestamp: new Date().toISOString()
    });

    await incident.save();

    if (unitId) {
        await Unit.findOneAndUpdate({ id: unitId }, { status: 'Busy (Active)' });
    }

    try {
      socketService.getIO().emit('unitAssigned', incident);
      socketService.getIO().to(`user_${incident.reporterPhone}`).emit('incidentStatusChanged', incident);
    } catch(err) { console.error('Socket emit failed', err); }

    // AUTO-CREATE NOTIFICATION
    if (incident.reporterPhone) {
      const userId = await findUserIdByPhone(incident.reporterPhone);
      if (userId) {
        await createNotification({
          userId,
          type: 'UPDATE',
          title: 'Unit Assigned',
          message: `Unit ${unitId} has been assigned to your emergency (${id}). Help is on the way.`,
          targetRoute: '/reports',
        });
      }
    }

    res.json({ status: 'success', data: incident });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// NEW: Cancel incident
exports.cancelIncident = async (req, res) => {
  try {
    const { id } = req.params;
    
    const incident = await Incident.findOne({ id });
    if (!incident) return res.status(404).json({ status: 'error', message: 'Incident not found' });

    // Don't allow cancelling already completed/closed incidents
    if (['REQUEST_COMPLETED', 'REQUEST_CLOSED', 'CANCELLED'].includes(incident.status)) {
      return res.status(400).json({ status: 'error', message: 'Incident is already resolved or cancelled' });
    }

    incident.status = 'CANCELLED';
    incident.timeline.forEach(t => t.current = false);
    incident.timeline.push({
      state: 'CANCELLED',
      done: true,
      current: true,
      timestamp: new Date().toISOString()
    });

    await incident.save();

    // Free up the assigned unit
    if (incident.assignedUnit) {
      await Unit.findOneAndUpdate({ id: incident.assignedUnit }, { status: 'Available' });
    }

    // Complete any linked Safe Journey
    const linkedJourney = await SafeJourney.findOneAndUpdate(
        { incidentId: id },
        { status: 'COMPLETED' },
        { new: true }
    );

    await addLog('User', 'Incident Cancelled', 'SUCCESS', `ID: ${id}`);

    try {
      socketService.getIO().emit('incidentUpdated', incident);
      if (linkedJourney) {
        socketService.getIO().emit('safeJourneyCompleted', linkedJourney);
      }
    } catch(err) { console.error('Socket emit failed', err); }

    // Notify the user
    if (incident.reporterPhone) {
      const userId = await findUserIdByPhone(incident.reporterPhone);
      if (userId) {
        await createNotification({
          userId,
          type: 'SYSTEM',
          title: 'Emergency Cancelled',
          message: `Your emergency report (${id}) has been cancelled.`,
          targetRoute: '/reports',
        });
      }
    }

    res.json({ status: 'success', data: incident });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.updateIncidentContext = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const incident = await Incident.findOneAndUpdate({ id }, updateData, { new: true });
    if (!incident) return res.status(404).json({ status: 'error', message: 'Incident not found' });

    try {
      socketService.getIO().emit('incidentUpdated', incident);
    } catch(err) { console.error('Socket emit failed', err); }

    res.json({ status: 'success', data: incident });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Geospatial query to find nearest units
exports.getNearestUnits = async (req, res) => {
  try {
    const { lat, lng, type } = req.query;
    if (!lat || !lng) return res.status(400).json({ status: 'error', message: 'Missing lat/lng' });

    const query = { status: 'Available' };
    if (type) query.type = type;

    const units = await Unit.find(query).lean().exec();

    // Simple haversine distance sorting for robustness
    const toRad = (value) => value * Math.PI / 180;
    const calcDist = (lat1, lon1, lat2, lon2) => {
        const R = 6371; // km
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
                Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    };

    const targetLat = parseFloat(lat);
    const targetLng = parseFloat(lng);

    units.forEach(u => {
        if (u.coordinates && u.coordinates.length === 2) {
            u.distanceKm = calcDist(targetLat, targetLng, u.coordinates[0], u.coordinates[1]);
        } else {
            u.distanceKm = 9999;
        }
    });

    units.sort((a, b) => a.distanceKm - b.distanceKm);

    res.json({ status: 'success', data: units.slice(0, 10) }); // Top 10 nearest
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.getNearby = async (req, res) => {
  try {
    const { lat, lng, department } = req.query;
    if (!lat || !lng) return res.status(400).json({ status: 'error', message: 'Missing lat/lng' });

    // Map personnel department to incident type
    let allowedType = null;
    if (department) {
      if (department === 'AMBULANCE') allowedType = 'MEDICAL';
      else if (department === 'POLICE') allowedType = 'POLICE';
      else if (department === 'FIRE_DEPT' || department === 'FIRE') allowedType = 'FIRE';
      else if (department === 'RESCUE') allowedType = 'RESCUE';
    }

    // Only get incidents that need a unit
    let query = { status: 'REQUEST_SUBMITTED' };
    if (allowedType) {
      query.type = { $in: [allowedType, 'EMERGENCY'] };
    }

    const incidents = await Incident.find(query).lean().exec();

    const toRad = (value) => value * Math.PI / 180;
    const calcDist = (lat1, lon1, lat2, lon2) => {
        const R = 6371; // km
        const dLat = toRad(lat2 - lat1);
        const dLon = toRad(lon2 - lon1);
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
                Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    };

    const targetLat = parseFloat(lat);
    const targetLng = parseFloat(lng);

    incidents.forEach(inc => {
        if (inc.coordinates && inc.coordinates.length === 2) {
            inc.distanceKm = calcDist(targetLat, targetLng, inc.coordinates[0], inc.coordinates[1]);
        } else {
            inc.distanceKm = 9999;
        }
    });

    incidents.sort((a, b) => a.distanceKm - b.distanceKm);

    res.json({ status: 'success', data: incidents.slice(0, 20) }); // Return nearest 20
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.acceptIncident = async (req, res) => {
  try {
    const { id } = req.params;
    
    // req.user comes from auth middleware
    const personnel = await User.findById(req.user._id);
    if (!personnel) return res.status(404).json({ status: 'error', message: 'Personnel not found' });
    
    if (personnel.status === 'Busy (Active)') {
      const currentMission = await Incident.findOne({
        assignedUnit: personnel.id,
        status: { $nin: ['REQUEST_COMPLETED', 'REQUEST_CLOSED', 'CANCELLED'] }
      });
      if (currentMission) {
        return res.status(400).json({ status: 'error', message: 'You are already assigned to an active mission.' });
      }
      // If no active mission found, it's a stale flag. Let them proceed.
    }

    const incident = await Incident.findOne({ id });
    if (!incident) return res.status(404).json({ status: 'error', message: 'Incident not found' });

    if (incident.status !== 'REQUEST_SUBMITTED') {
      return res.status(400).json({ status: 'error', message: 'This incident has already been accepted or resolved.' });
    }

    // Accept it
    incident.assignedUnit = personnel.id;
    incident.status = 'UNIT_EN_ROUTE';

    incident.timeline.forEach(t => t.current = false);
    incident.timeline.push({
      state: 'UNIT_EN_ROUTE',
      done: true,
      current: true,
      timestamp: new Date().toISOString()
    });

    await incident.save();

    // Mark personnel as busy
    personnel.status = 'Busy (Active)';
    await personnel.save();

    // Also mark the corresponding unit as busy
    const unit = await Unit.findOne({ id: personnel.id });
    if (unit) {
      unit.status = 'Busy (Active)';
      await unit.save();
    }

    // Broadcast to web dashboard
    try {
      socketService.getIO().emit('incidentUpdated', incident);
      socketService.getIO().emit('unitAssigned', incident);
      if (incident.reporterPhone) {
        socketService.getIO().to(`user_${incident.reporterPhone}`).emit('incidentStatusChanged', incident);
      }
    } catch(err) { console.error('Socket emit failed', err); }

    // Notify citizen
    if (incident.reporterPhone) {
      const userId = await findUserIdByPhone(incident.reporterPhone);
      if (userId) {
        await createNotification({
          userId,
          type: 'UPDATE',
          title: 'Unit En Route',
          message: `Unit ${personnel.fullName} (${personnel.department}) has accepted your request and is en route.`,
          targetRoute: '/reports',
        });
      }
    }

    res.json({ status: 'success', data: incident });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.getActiveMission = async (req, res) => {
  try {
    const personnel = await User.findById(req.user._id);
    if (!personnel) return res.status(404).json({ status: 'error', message: 'Personnel not found' });

    // Find any mission assigned to this personnel that is not completed, closed, or cancelled
    const incident = await Incident.findOne({
      assignedUnit: personnel.id,
      status: { $nin: ['REQUEST_COMPLETED', 'REQUEST_CLOSED', 'CANCELLED'] }
    });

    if (!incident) {
      return res.json({ status: 'success', data: null });
    }

    res.json({ status: 'success', data: incident });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.getPersonnelHistory = async (req, res) => {
  try {
    const personnel = await User.findById(req.user._id);
    if (!personnel) return res.status(404).json({ status: 'error', message: 'Personnel not found' });

    // Find all missions assigned to this personnel that are completed or closed
    const incidents = await Incident.find({
      assignedUnit: personnel.id,
      status: { $in: ['REQUEST_COMPLETED', 'REQUEST_CLOSED'] }
    }).sort({ timestamp: -1 }).lean().exec();

    res.json({ status: 'success', data: incidents });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.getPersonnelStats = async (req, res) => {
  try {
    const personnel = await User.findById(req.user._id);
    if (!personnel) return res.status(404).json({ status: 'error', message: 'Personnel not found' });

    // Fetch all completed/closed missions
    const incidents = await Incident.find({
      assignedUnit: personnel.id,
      status: { $in: ['REQUEST_COMPLETED', 'REQUEST_CLOSED'] }
    }).lean().exec();

    const resolvedCount = incidents.length;
    let avgResponseStr = "0m 0s";

    if (resolvedCount > 0) {
      let totalMs = 0;
      let validCount = 0;

      incidents.forEach(inc => {
        // Look at timeline to find when arrived vs when incident was reported
        const arrivedEvent = inc.timeline?.find(t => t.state === 'UNIT_ARRIVED');

        if (arrivedEvent) {
          const start = new Date(inc.timestamp);
          const end = new Date(arrivedEvent.timestamp);
          if (!isNaN(start) && !isNaN(end)) {
            totalMs += (end - start);
            validCount++;
          }
        }
      });

      if (validCount > 0) {
        const avgMs = totalMs / validCount;
        const totalSeconds = Math.floor(avgMs / 1000);
        const m = Math.floor(totalSeconds / 60);
        const s = totalSeconds % 60;
        avgResponseStr = `${m}m ${s}s`;
      }
    }

    res.json({
      status: 'success',
      data: {
        resolvedCount,
        avgResponse: avgResponseStr
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
