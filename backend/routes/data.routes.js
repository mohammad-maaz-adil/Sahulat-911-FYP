const express = require('express');
const router = express.Router();
const { getDisasters, getHazards, getLogs, getInfrastructure } = require('../controllers/data.controller');

router.get('/disasters', getDisasters);
router.get('/hazards', getHazards);
router.get('/logs', getLogs);
router.get('/infrastructure', getInfrastructure);

module.exports = router;
