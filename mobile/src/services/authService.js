// ============================================
// Sahulat 911 - Auth Service
// Maps to existing backend auth routes
// ============================================

import api from './api';

/**
 * Login user
 * Backend: POST /api/auth/login
 * Expects: { adminId, password }
 */
export const loginUser = async (adminId, password) => {
  const response = await api.post('/auth/login', { adminId, password });
  return response.data; // { status, data: {user}, token }
};

/**
 * Register new citizen user
 * Backend: POST /api/auth/register (needs to be added to backend)
 * Expects: { fullName, email, phoneNumber, password }
 */
export const registerUser = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

/**
 * Get current user profile
 * Backend: GET /api/auth/me (requires Bearer token)
 */
export const getProfile = async () => {
  const response = await api.get('/auth/me');
  return response.data; // { status, data: {user} }
};

/**
 * Update user profile
 * Backend: PUT /api/auth/profile
 * Expects: { userId, data: {...fields} }
 */
export const updateUserProfile = async (userId, data) => {
  const response = await api.put('/auth/profile', { userId, data });
  return response.data;
};

/**
 * Update emergency contacts
 * Backend: PUT /api/auth/emergency-contacts
 * Expects: { contacts: [...] }
 */
export const updateEmergencyContacts = async (contacts) => {
  const response = await api.put('/auth/emergency-contacts', { contacts });
  return response.data;
};

/**
 * Logout user
 * Backend: POST /api/auth/logout
 */
export const logoutUser = async () => {
  try {
    await api.post('/auth/logout');
  } catch {
    // Logout should succeed even if API call fails
  }
};

/**
 * Change password
 * Backend: PUT /api/auth/change-password (protected route)
 * Expects: { currentPassword, newPassword }
 * User is identified via the Bearer token (protect middleware)
 */
export const changePassword = async (userId, currentPassword, newPassword) => {
  const response = await api.put('/auth/change-password', { currentPassword, newPassword });
  return response.data;
};

/**
 * Initiate password reset
 * Backend: POST /api/auth/initiate-reset
 */
export const initiatePasswordReset = async (adminId) => {
  const response = await api.post('/auth/initiate-reset', { adminId });
  return response.data;
};

/**
 * Verify OTP for password reset
 * Backend: POST /api/auth/verify-otp
 */
export const verifyOtp = async (adminId, code) => {
  const response = await api.post('/auth/verify-otp', { adminId, code });
  return response.data;
};

/**
 * Reset password with verified OTP
 * Backend: POST /api/auth/reset-password
 */
export const resetPassword = async (adminId, code, newPassword, confirmPassword, forcedUserId) => {
  const response = await api.post('/auth/reset-password', {
    adminId,
    code,
    newPassword,
    confirmPassword,
    forcedUserId,
  });
  return response.data;
};

/**
 * Send OTP for email/phone verification
 * Backend: POST /api/auth/send-verification-otp
 * Expects: { type: 'email' | 'phone' }
 */
export const sendVerificationOtp = async (type) => {
  const response = await api.post('/auth/send-verification-otp', { type });
  return response.data;
};

/**
 * Verify OTP for email/phone
 * Backend: POST /api/auth/verify-account-otp
 * Expects: { type: 'email' | 'phone', code }
 */
export const verifyAccountOtp = async (type, code) => {
  const response = await api.post('/auth/verify-account-otp', { type, code });
  return response.data;
};

/**
 * Verify Safety PIN
 * Backend: POST /api/auth/verify-pin
 */
export const verifySafetyPin = async (pin) => {
  const response = await api.post('/auth/verify-pin', { pin });
  return response.data;
};

/**
 * Send OTP for email/phone verification using an explicit token
 * Used during registration flow before user is authenticated in AuthContext
 * Backend: POST /api/auth/send-verification-otp
 * Expects: { type: 'email' | 'phone' }
 */
export const sendVerificationOtpWithToken = async (type, token) => {
  const response = await api.post('/auth/send-verification-otp', { type }, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

/**
 * Verify OTP for email/phone using an explicit token
 * Used during registration flow before user is authenticated in AuthContext
 * Backend: POST /api/auth/verify-account-otp
 * Expects: { type: 'email' | 'phone', code }
 */
export const verifyAccountOtpWithToken = async (type, code, token) => {
  const response = await api.post('/auth/verify-account-otp', { type, code }, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return response.data;
};

export const requestEmailChange = async (newEmail) => {
  const response = await api.post('/auth/request-email-change', { newEmail });
  return response.data;
};

export const verifyEmailChange = async (code) => {
  const response = await api.post('/auth/verify-email-change', { code });
  return response.data;
};

export const resetSafetyPin = async (password, newPin) => {
  const response = await api.post('/auth/reset-pin', { password, newPin });
  return response.data;
};
