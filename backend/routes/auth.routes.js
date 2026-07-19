const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth'); 
const { authLimiter } = require('../middleware/rateLimiter'); // Import strict limiter

// Apply authLimiter to sensitive routes
router.post('/register', authLimiter, authController.register); // Mobile citizen registration
router.post('/login', authLimiter, authController.login);
router.post('/logout', authController.logout);

router.get('/me', protect, authController.getProfile);
router.put('/change-password', protect, authController.changePassword);
router.put('/profile', protect, authController.updateProfile);
router.put('/emergency-contacts', protect, authController.updateEmergencyContacts);
router.post('/verify-pin', protect, authLimiter, authController.verifySafetyPin);
router.post('/reset-pin', protect, authLimiter, authController.resetSafetyPin);

// Apply authLimiter to password reset flow
router.post('/initiate-reset', authLimiter, authController.initiateReset);
router.post('/verify-otp', authLimiter, authController.verifyOtp);
router.post('/reset-password', authLimiter, authController.resetPassword);

// OTP Verification for Signup
router.post('/send-verification-otp', protect, authLimiter, authController.sendVerificationOtp);
router.post('/verify-account-otp', protect, authLimiter, authController.verifyAccountOtp);

// Email Change Flow
router.post('/request-email-change', protect, authLimiter, authController.requestEmailChange);
router.post('/verify-email-change', protect, authLimiter, authController.verifyEmailChange);

module.exports = router;