const express = require('express');
const router = express.Router();
const { getPending, submit, process } = require('../controllers/requests.controller');

router.get('/pending', getPending);
router.post('/submit', submit);
router.post('/:id/process', process);

module.exports = router;
