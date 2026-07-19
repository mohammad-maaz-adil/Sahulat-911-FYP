const express = require('express');
const router = express.Router();
const { getAll, update, publish } = require('../controllers/shifts.controller');

router.get('/', getAll);
router.post('/update', update);
router.post('/publish', publish);

module.exports = router;
