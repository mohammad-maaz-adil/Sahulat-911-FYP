const express = require('express');
const router = express.Router();
const { getAll, add, deleteUser } = require('../controllers/personnel.controller');
const { validate, userCreateSchema } = require('../middleware/validator');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, getAll);
router.post('/add', protect, authorize('ADMIN'), userCreateSchema, validate, add);
router.delete('/:id', protect, authorize('ADMIN'), deleteUser);

module.exports = router;
