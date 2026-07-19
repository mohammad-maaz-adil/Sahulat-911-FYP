const express = require('express');
const router = express.Router();
const { getHistory, sendMessage } = require('../controllers/comms.controller');

router.post('/send', sendMessage);
router.get('/:unitId', getHistory);

module.exports = router;
