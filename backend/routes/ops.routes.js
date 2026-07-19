const express = require('express');
const router = express.Router();
const opsController = require('../controllers/ops.controller');

// Existing routes...
router.post('/tactical-scan', opsController.getTacticalIntel);

// NEW ROUTE: Fetch all hospitals for frontend sorting
router.get('/infrastructure', opsController.getInfrastructure);

module.exports = router;