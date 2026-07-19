const rateLimit = require('express-rate-limit');

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // Updated: 5 minutes cool down
  max: 500, // Limit each IP to 500 requests per 5 minutes
  standardHeaders: true, 
  legacyHeaders: false, 
  message: { status: 'error', message: 'Too many requests, please try again after 5 minutes.' }
});

// Strict limiter for authentication routes (login, reset)
const authLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // Updated: 5 minutes cool down
  max: 500, // Limit login attempts to 50 per IP per 5 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: 'error', message: 'Too many login attempts, please try again after 5 minutes.' }
});

module.exports = { apiLimiter, authLimiter };