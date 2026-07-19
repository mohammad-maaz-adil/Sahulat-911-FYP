const express = require('express');
const router = express.Router();
const { getAll, create, updateStatus, assignUnit, getResolved, getUserIncidents, getNearestUnits, updateIncidentContext, cancelIncident, getNearby, acceptIncident, getActiveMission, getPersonnelHistory, getPersonnelStats } = require('../controllers/incident.controller');
const { protect } = require('../middleware/auth');

router.get('/incidents', getAll);
router.post('/incidents', create);
router.put('/incidents/:id/status', updateStatus);
router.put('/incidents/:id/assign', assignUnit);
router.put('/incidents/:id/cancel', cancelIncident);
router.put('/incidents/:id', updateIncidentContext);
router.get('/reports', getResolved);
router.get('/incidents/user/:phone', getUserIncidents);
router.get('/units/nearest', getNearestUnits);
router.get('/incidents/nearby', getNearby);
router.post('/incidents/:id/accept', protect, acceptIncident);
router.get('/incidents/active-mission', protect, getActiveMission);
router.get('/incidents/personnel/history', protect, getPersonnelHistory);
router.get('/incidents/personnel/stats', protect, getPersonnelStats);

module.exports = router;
