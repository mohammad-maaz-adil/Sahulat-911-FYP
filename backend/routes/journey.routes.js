const express = require('express');
const router = express.Router();
const journeyController = require('../controllers/journey.controller');
const { protect } = require('../middleware/auth');

router.post('/start', protect, journeyController.startJourney);
router.put('/:journeyId/location', protect, journeyController.updateLocation);
router.put('/:journeyId/stop', protect, journeyController.stopJourney);
router.put('/:journeyId/sos', protect, journeyController.triggerSOS);
router.put('/:journeyId/dispatch', protect, journeyController.dispatchSOS);
router.put('/:journeyId/resolve', protect, journeyController.resolveJourney);
router.get('/active', protect, journeyController.getActiveJourneys);

module.exports = router;
