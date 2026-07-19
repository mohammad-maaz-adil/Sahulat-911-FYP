const { body, validationResult } = require('express-validator');
const mongoSanitize = require('mongo-sanitize');

const validate = (req, res, next) => {
  // Sanitize all inputs to prevent NoSQL injection
  req.body = mongoSanitize(req.body);
  req.params = mongoSanitize(req.params);
  req.query = mongoSanitize(req.query);

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ status: 'error', message: 'Validation failed', errors: errors.array() });
  }
  next();
};

const loginSchema = [
  body('adminId').trim().notEmpty().withMessage('ID/Badge is required').isLength({ max: 50 }).escape(),
  body('password').notEmpty().withMessage('Password is required'),
];

const resetPasswordSchema = [
  body('newPassword')
    .notEmpty().withMessage('New password is required')
    .isLength({ min: 10 }).withMessage('Password must be at least 10 characters')
    .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
    .matches(/[a-z]/).withMessage('Password must contain at least one lowercase letter')
    .matches(/[0-9]/).withMessage('Password must contain at least one number')
    .matches(/[\W]/).withMessage('Password must contain at least one special character'),
];

const userCreateSchema = [
  body('fullName').trim().notEmpty().withMessage('Full Name is required').escape(),
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('badgeId').trim().notEmpty().withMessage('Badge ID is required').escape(),
  body('role').isIn(['ADMIN', 'OPERATOR', 'SUPERVISOR']).withMessage('Invalid Role'),
  body('department').isIn(['AMBULANCE', 'FIRE_DEPT', 'POLICE', 'DISPATCH', 'RESCUE']).withMessage('Invalid Department')
];

module.exports = { validate, loginSchema, resetPasswordSchema, userCreateSchema };
