const SafeJourney = require('../models/SafeJourney');
const User = require('../models/User');
const Incident = require('../models/Incident');
const socketService = require('../utils/socket');

exports.startJourney = async (req, res) => {
  try {
    const user = req.user;
    if (!user) return res.status(404).json({ status: 'error', message: 'User not found' });

    // Cancel existing active journeys for this user to avoid duplicates
    await SafeJourney.updateMany(
      { userId: user.id, status: { $in: ['ACTIVE', 'SOS_TRIGGERED'] } },
      { $set: { status: 'COMPLETED' } }
    );

    const { destination, expectedEndTime, currentLocation } = req.body;

    const newJourney = await SafeJourney.create({
      userId: user.id,
      userPhone: user.phoneNumber || 'Unknown',
      userName: user.fullName || 'Citizen',
      destination,
      expectedEndTime,
      currentLocation
    });

    // Notify admins via socket
    try { socketService.getIO().emit('safeJourneyStarted', newJourney); } catch(e) {}

    res.status(201).json({ status: 'success', data: newJourney });
  } catch (error) {
    console.error('startJourney error:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.updateLocation = async (req, res) => {
  try {
    const { journeyId } = req.params;
    const { currentLocation } = req.body;

    const journey = await SafeJourney.findByIdAndUpdate(
      journeyId,
      { currentLocation, lastUpdated: new Date() },
      { new: true }
    );

    if (!journey) return res.status(404).json({ status: 'error', message: 'Journey not found' });

    try { socketService.getIO().emit('safeJourneyLocationUpdated', journey); } catch(e) {}

    res.json({ status: 'success', data: journey });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Called from MOBILE when user enters PIN to stop the journey
exports.stopJourney = async (req, res) => {
  try {
    const { journeyId } = req.params;

    const journey = await SafeJourney.findById(journeyId);
    if (!journey) return res.status(404).json({ status: 'error', message: 'Journey not found' });

    journey.status = 'COMPLETED';
    await journey.save();

    try { socketService.getIO().emit('safeJourneyCompleted', journey); } catch(e) {}

    res.json({ status: 'success', data: journey });
  } catch (error) {
    console.error('stopJourney error:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Called from MOBILE when SOS is triggered (timer expiry or manual SOS)
exports.triggerSOS = async (req, res) => {
  try {
    const { journeyId } = req.params;

    const journey = await SafeJourney.findByIdAndUpdate(
      journeyId,
      { status: 'SOS_TRIGGERED' },
      { new: true }
    );

    if (!journey) return res.status(404).json({ status: 'error', message: 'Journey not found' });

    try { socketService.getIO().emit('safeJourneySOS', journey); } catch(e) {}

    res.json({ status: 'success', data: journey });
  } catch (error) {
    console.error('triggerSOS error:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Called from WEB DASHBOARD when admin clicks "Dispatch Unit"
exports.dispatchSOS = async (req, res) => {
  try {
    const { journeyId } = req.params;

    const journey = await SafeJourney.findById(journeyId);
    if (!journey) return res.status(404).json({ status: 'error', message: 'Journey not found' });

    // Only create an Incident if one doesn't already exist for this journey
    if (!journey.incidentId) {
      const timestamp = new Date().toISOString();
      const generatedId = `INC-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 10000)}`;
      
      const newIncident = await Incident.create({
        id: generatedId,
        type: 'POLICE',
        reporterName: journey.userName,
        reporterPhone: journey.userPhone,
        location: journey.destination || 'Safe Journey Location',
        coordinates: [journey.currentLocation.latitude, journey.currentLocation.longitude],
        timestamp,
        status: 'REQUEST_SUBMITTED',
        severity: 'CRIT',
        description: `🚨 SAFE JOURNEY DISPATCH — Guardian operator dispatched unit. Destination: ${journey.destination}`,
        timeline: [
          { state: 'REQUEST_SUBMITTED', done: true, current: true, timestamp }
        ]
      });

      // Use the generated string ID directly, NOT newIncident.id (Mongoose virtual)
      journey.incidentId = generatedId;
      journey.status = 'SOS_TRIGGERED';
      await journey.save();

      // Notify dispatchers
      try {
        socketService.getIO().emit('incidentCreated', newIncident);
        socketService.getIO().emit('safeJourneySOS', journey);
      } catch(e) {}
    }

    res.json({ status: 'success', data: journey });
  } catch (error) {
    console.error('dispatchSOS error:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// Called from WEB DASHBOARD when admin clicks "Resolve"
exports.resolveJourney = async (req, res) => {
  try {
    const { journeyId } = req.params;

    const journey = await SafeJourney.findById(journeyId);
    if (!journey) return res.status(404).json({ status: 'error', message: 'Journey not found' });

    // Mark journey as completed
    journey.status = 'COMPLETED';
    await journey.save();

    // If there's an associated incident, resolve it too
    if (journey.incidentId) {
      const incident = await Incident.findOne({ id: journey.incidentId });
      if (incident && !['REQUEST_COMPLETED', 'REQUEST_CLOSED', 'CANCELLED'].includes(incident.status)) {
        incident.status = 'REQUEST_COMPLETED';
        incident.timeline.forEach(t => t.current = false);
        incident.timeline.push({
          state: 'REQUEST_COMPLETED',
          done: true,
          current: true,
          timestamp: new Date().toISOString()
        });
        await incident.save();

        // Free up assigned unit if any
        if (incident.assignedUnit) {
          const Unit = require('../models/Unit');
          await Unit.findOneAndUpdate({ id: incident.assignedUnit }, { status: 'Available' });
          await User.findOneAndUpdate({ id: incident.assignedUnit }, { status: 'Inactive' });
        }

        try {
          socketService.getIO().emit('incidentUpdated', incident);
          if (incident.reporterPhone) {
            socketService.getIO().to(`user_${incident.reporterPhone}`).emit('incidentStatusChanged', incident);
          }
        } catch(e) {}
      }
    }

    try { socketService.getIO().emit('safeJourneyCompleted', journey); } catch(e) {}

    res.json({ status: 'success', data: journey });
  } catch (error) {
    console.error('resolveJourney error:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.getActiveJourneys = async (req, res) => {
  try {
    const journeys = await SafeJourney.find({ status: { $in: ['ACTIVE', 'SOS_TRIGGERED'] } }).lean();
    
    // Stitch user details
    const userIds = [...new Set(journeys.map(j => j.userId))];
    const users = userIds.length > 0 
      ? await User.find({ id: { $in: userIds } }).select('cnic address emergencyContacts id').lean()
      : [];
    
    // Stitch incident details
    const incidentIds = [...new Set(journeys.map(j => j.incidentId).filter(Boolean))];
    const incidents = incidentIds.length > 0 
      ? await Incident.find({ id: { $in: incidentIds } }).select('id status assignedUnit updatedAt').lean()
      : [];

    const userMap = {};
    users.forEach(u => { userMap[u.id] = u; });

    const incidentMap = {};
    incidents.forEach(i => { incidentMap[i.id] = i; });

    const enrichedJourneys = journeys.map(j => ({
      ...j,
      userDetails: userMap[j.userId] || null,
      incidentStatus: j.incidentId && incidentMap[j.incidentId] ? incidentMap[j.incidentId].status : null,
      incidentDetails: j.incidentId && incidentMap[j.incidentId] ? incidentMap[j.incidentId] : null
    }));

    res.json({ status: 'success', data: enrichedJourneys });
  } catch (error) {
    console.error('getActiveJourneys error:', error);
    res.status(500).json({ status: 'error', message: error.message });
  }
};
