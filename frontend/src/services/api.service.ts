// FIXED: Use Environment Variable for Production, fallback to localhost
const API_BASE_URL = 'http://192.168.0.33:5000';

const callApi = async (method: string, endpoint: string, body?: any) => {
  const token = localStorage.getItem('sahulat_auth_token');

  const headers: any = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    const contentType = response.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      const text = await response.text();
      throw new Error(`Server returned non-JSON response: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();

    if (!response.ok) {
      // FIXED: Do NOT remove token here. Let authContext handle it based on the error code.
      // We prepend the status code so authContext can detect [401] easily.
      throw new Error(`[${response.status}] ${data.message || response.statusText}`);
    }

    return {
      data: data.data || data,
      token: data.token,
      status: 'success',
      message: data.message
    };

  } catch (error: any) {
    console.error(`API Request Failed: ${endpoint}`, error);
    throw error;
  }
};

export const api = {
  auth: {
    login: async (adminId: string, pass: string) => await callApi('POST', '/api/auth/login', { adminId, password: pass }),
    me: async () => await callApi('GET', '/api/auth/me'),
    logout: async (userId: string) => await callApi('POST', '/api/auth/logout', { userId }),
    updateProfile: async (userId: string, data: any, callerId?: string) => await callApi('PUT', '/api/auth/profile', { userId, data, callerId }),
    changePassword: async (currentPassword: string, newPassword: string) => await callApi('PUT', '/api/auth/change-password', { currentPassword, newPassword }),
    initiateReset: async (adminId: string) => await callApi('POST', '/api/auth/initiate-reset', { adminId }),
    verifyOtp: async (adminId: string, code: string) => await callApi('POST', '/api/auth/verify-otp', { adminId, code }),
    resetPassword: async (resetData: {
      adminId?: string;
      code: string;
      newPassword: string;
      confirmPassword: string;
      forcedUserId?: string
    }) => await callApi('POST', '/api/auth/reset-password', resetData),
  },
  personnel: {
    getAll: async () => (await callApi('GET', '/api/personnel')).data,
    add: async (data: any) => (await callApi('POST', '/api/personnel/add', data)).data,
    delete: async (id: string) => (await callApi('DELETE', `/api/personnel/${id}`)).data,
  },
  incidents: {
    getAll: async () => (await callApi('GET', '/api/incidents')).data,
    create: async (data: any) => (await callApi('POST', '/api/incidents', data)).data,
    updateStatus: async (id: string, status: string) => await callApi('PUT', `/api/incidents/${id}/status`, { status }),
    assignUnit: async (id: string, unitId: string) => await callApi('PUT', `/api/incidents/${id}/assign`, { unitId }),
  },
  reports: {
    getResolved: async () => (await callApi('GET', '/api/reports')).data,
  },
  units: {
    getAll: async () => (await callApi('GET', '/api/units')).data,
    add: async (data: any) => (await callApi('POST', '/api/units/add', data)).data,
    updateStatus: async (id: string, status: string) => (await callApi('PUT', `/api/units/${id}/status`, { status })).data,
    deployBatch: async (unitIds: string[], location: string, targetId?: string) => (await callApi('POST', '/api/units/deploy-batch', { unitIds, location, targetId })).data,
  },
  ops: {
    getShifts: async () => (await callApi('GET', '/api/shifts')).data,
    updateShift: async (shiftData: any) => (await callApi('POST', '/api/shifts/update', shiftData)).data,
    publishShifts: async () => await callApi('POST', '/api/shifts/publish'),
    getTacticalIntel: async (lat: number, lng: number, type: string) => (await callApi('POST', '/api/ops/tactical-scan', { lat, lng, type })).data,
    getLogs: async () => (await callApi('GET', '/api/logs')).data,
    getDisasters: async () => (await callApi('GET', '/api/disasters')).data,
    getHazards: async () => (await callApi('GET', '/api/hazards')).data,
    getInfrastructure: async () => (await callApi('GET', '/api/infrastructure')).data,
    addDisaster: async (data: any) => (await callApi('POST', '/api/disaster/create', data)).data,
    declareEmergency: async (type: string, location?: string, unitCounts?: any) => await callApi('POST', '/api/disaster/declare', { type, location, unitCounts }),
    broadcast: async (message: string) => await callApi('POST', '/api/disaster/broadcast', { message }),
  },
  requests: {
    getPending: async () => (await callApi('GET', '/api/requests/pending')).data,
    submit: async (data: any) => (await callApi('POST', '/api/requests/submit', data)).data,
    process: async (id: string, status: string, role: string, designation: string) => await callApi('POST', `/api/requests/${id}/process`, { status, role, designation }),
  },
  journeys: {
    getActive: async () => (await callApi('GET', '/api/journeys/active')).data,
    triggerSOS: async (id: string) => await callApi('PUT', `/api/journeys/${id}/sos`),
    dispatch: async (id: string) => await callApi('PUT', `/api/journeys/${id}/dispatch`),
    stop: async (id: string) => await callApi('PUT', `/api/journeys/${id}/stop`),
    resolve: async (id: string) => await callApi('PUT', `/api/journeys/${id}/resolve`),
  },
  comms: {
    getHistory: async (unitId: string) => (await callApi('GET', `/api/comms/${unitId}`)).data,
    sendMessage: async (msg: any) => (await callApi('POST', '/api/comms/send', msg)).data,
  },
  notifications: {
    getAll: async () => (await callApi('GET', '/api/notifications')).data,
    markRead: async (id: string) => await callApi('PUT', `/api/notifications/${id}/read`),
    markAllRead: async () => await callApi('PUT', '/api/notifications/read-all'),
  }
};