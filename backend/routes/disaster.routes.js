const express = require('express');
const router = express.Router();
const { declare, broadcast, create } = require('../controllers/disaster.controller');
const { protect, authorize } = require('../middleware/auth');

// FIXED: Added 'DISPATCHER' to roles so standard operators can also broadcast
router.post('/create', protect, authorize('ADMIN', 'SUPERVISOR', 'DISPATCHER'), create);
router.post('/declare', protect, authorize('ADMIN', 'SUPERVISOR', 'DISPATCHER'), declare);
router.post('/broadcast', protect, authorize('ADMIN', 'SUPERVISOR', 'DISPATCHER'), broadcast);

module.exports = router;