// ============================================
// Sahulat 911 - Axios API Instance
// Central HTTP client with auth interceptors
// ============================================

import axios from 'axios';
import * as SecureStore from '../utils/storage';
import Config from '../config/env';

const api = axios.create({
  baseURL: Config.API_URL,
  timeout: Config.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ---- Request Interceptor: Attach Bearer token ----
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      // SecureStore read failed — log it, but continue without token so app doesn't crash
      console.warn('SecureStore error reading auth_token:', error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ---- Response Interceptor: Handle 401 globally ----
let onUnauthorizedCallback = null;

export const setOnUnauthorized = (callback) => {
  onUnauthorizedCallback = callback;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;

    // ---- Auto-retry on network errors (handles Railway cold starts) ----
    // Only retry if: no response (network error), not already retried, and method is safe or it's a POST we want to retry
    if (!error.response && !config.__retried) {
      config.__retried = true;
      // Wait 2 seconds for the server to wake up, then retry
      await new Promise(resolve => setTimeout(resolve, 2000));
      return api(config);
    }

    if (error.response?.status === 401) {
      // Clear stored token on unauthorized
      try {
        await SecureStore.deleteItemAsync('auth_token');
        await SecureStore.deleteItemAsync('user_data');
      } catch { }

      if (onUnauthorizedCallback) {
        onUnauthorizedCallback();
      }
    }

    // Enhance error message
    if (!error.response) {
      if (error.code === 'ECONNABORTED') {
        error.userMessage = 'Connection timed out. Please try again.';
      } else {
        error.userMessage = 'Network error. Please check your connection.';
      }
    } else if (error.response.status === 403) {
      error.userMessage = error.response.data?.message || 'Access denied.';
      error.pendingRequest = error.response.data?.pendingRequest;
      error.referenceNumber = error.response.data?.referenceNumber;
    } else if (error.response.status === 500) {
      error.userMessage = 'Server error. Please try again later.';
    } else {
      error.userMessage = error.response.data?.message || 'Something went wrong.';
    }

    return Promise.reject(error);
  }
);

export default api;
