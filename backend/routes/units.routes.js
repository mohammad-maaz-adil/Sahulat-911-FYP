const express = require('express');
const router = express.Router();
const { getAll, add, updateStatus } = require('../controllers/units.controller');
const { deployBatch } = require('../controllers/disaster.controller'); // Reuse disaster logic for full effect (logging/alerts)

router.get('/', getAll);
router.post('/add', add);
router.put('/:id/status', updateStatus);
router.post('/deploy-batch', deployBatch); // Route expected by frontend snippet

module.exports = router;
