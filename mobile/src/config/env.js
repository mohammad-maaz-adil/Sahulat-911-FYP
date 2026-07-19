// ============================================
// Sahulat 911 - Environment Configuration
// ============================================

// Android emulator uses 10.0.2.2 to access host machine's localhost
// For physical device testing, use your machine's local IP (e.g., 192.168.x.x)
// For production, replace with your deployed backend URL

const ENV = {
  development: {
    API_URL: 'http://192.168.0.33:5000/api',
    TIMEOUT: 30000,        // 30 seconds default
    SOS_TIMEOUT: 10000,     // 10 seconds for SOS
    INCIDENT_TIMEOUT: 15000,
  },
  production: {
    API_URL: 'https://mobile-app-backend-production-69ed.up.railway.app/api',
    TIMEOUT: 60000,        // 60 seconds (Wait for Railway cold start & large image uploads)
    SOS_TIMEOUT: 15000,
    INCIDENT_TIMEOUT: 30000,
  },
};

const getEnv = () => {
  if (__DEV__) {
    return ENV.development;
  }
  // Warn if production URL hasn't been configured
  if (ENV.production.API_URL.includes('your-backend-url')) {
    console.error(
      '[Sahulat 911] CRITICAL: Production API URL has not been configured. ' +
      'Update ENV.production.API_URL in src/config/env.js before building for production.'
    );
  }
  return ENV.production;
};

export const Config = getEnv();
export default Config;
