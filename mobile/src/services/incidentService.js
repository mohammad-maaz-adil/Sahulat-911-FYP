// ============================================
// Sahulat 911 - Incident Service
// Maps to existing backend incident routes
// ============================================

import api from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Network from 'expo-network';
import { Alert } from 'react-native';

const OFFLINE_QUEUE_KEY = '@sos_offline_queue';

// ── Offline Sync Logic ──
export const queueOfflineSOS = async (payload) => {
  try {
    const queueJson = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
    const queue = queueJson ? JSON.parse(queueJson) : [];
    queue.push({ ...payload, queuedAt: Date.now() });
    await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  } catch (e) { console.error('Failed to queue SOS', e); }
};

export const processOfflineQueue = async () => {
  try {
    const state = await Network.getNetworkStateAsync();
    if (!state.isConnected) return;

    const queueJson = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
    if (!queueJson) return;
    
    const queue = JSON.parse(queueJson);
    if (queue.length === 0) return;

    const remainingQueue = [];
    let syncedCount = 0;

    for (const item of queue) {
      try {
        const { queuedAt, ...payload } = item;
        await api.post('/incidents', payload);
        syncedCount++;
      } catch (err) {
        // Discard if the server returned a 4xx error (Bad Request, etc.)
        // Otherwise, keep it in the queue for the next network retry.
        if (err.response && err.response.status >= 400 && err.response.status < 500) {
          console.warn('Discarding malformed offline SOS from queue:', err.response.data);
        } else {
          remainingQueue.push(item);
        }
      }
    }

    await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(remainingQueue));
    
    if (syncedCount > 0) {
      Alert.alert("Connection Restored", "Your queued SOS emergency report has been successfully dispatched to the command center!");
    }
  } catch (e) { console.error('Queue processing failed', e); }
};

let syncInterval = null;

export const startOfflineSyncWatcher = () => {
  if (syncInterval) {
    clearInterval(syncInterval);
  }
  // Check every 10 seconds for connectivity to sync queued SOS
  syncInterval = setInterval(processOfflineQueue, 10000);
  processOfflineQueue();
};

export const stopOfflineSyncWatcher = () => {
  if (syncInterval) {
    clearInterval(syncInterval);
    syncInterval = null;
  }
};

/**
 * Create a new incident
 * Backend: POST /api/incidents
 */
export const createIncident = async (incidentData) => {
  const payload = {
    id: `INC-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 10000)}`,
    type: incidentData.type,
    reporterName: incidentData.reporterName,
    reporterPhone: incidentData.reporterPhone,
    location: incidentData.location,
    coordinates: incidentData.coordinates,
    severity: incidentData.severity,
    description: incidentData.description || 'Emergency reported via Sahulat 911 Mobile App',
    mediaUri: incidentData.mediaUri,
    status: 'REQUEST_SUBMITTED',
    timestamp: new Date().toISOString(),
  };

  // Check network before sending
  const networkState = await Network.getNetworkStateAsync();
  if (!networkState.isConnected && incidentData.severity === 'CRIT') {
    await queueOfflineSOS(payload);
    return { status: 'queued', data: payload };
  }

  try {
    const response = await api.post('/incidents', payload);
    return response.data;
  } catch (error) {
    if (!error.response && incidentData.severity === 'CRIT') {
      // It's a network error (no response from server)
      await queueOfflineSOS(payload);
      return { status: 'queued', data: payload };
    }
    throw error;
  }
};

/**
 * Get all incidents
 * Backend: GET /api/incidents
 */
export const getAllIncidents = async () => {
  const response = await api.get('/incidents');
  return response.data;
};

/**
 * Get incidents for a specific user (server-side filtering for speed)
 * Backend: GET /api/incidents/user/:phone
 */
export const getUserIncidents = async (reporterPhone) => {
  const response = await api.get(`/incidents/user/${encodeURIComponent(reporterPhone)}`);
  return response.data;
};

/**
 * Create SOS emergency incident (optimized for speed)
 */
export const createSOSIncident = async ({ reporterName, reporterPhone, location, coordinates, description, type }) => {
  return createIncident({
    type: type || 'EMERGENCY',
    reporterName,
    reporterPhone,
    location,
    coordinates,
    severity: 'CRIT',
    description: description || '🚨 SOS EMERGENCY — Immediate assistance required. Sent via Sahulat 911 SOS button.',
  });
};

/**
 * Update an existing incident (e.g., adding quick context after SOS)
 * Backend: PUT /api/incidents/:id
 */
export const updateIncident = async (id, updateData) => {
  const response = await api.put(`/incidents/${id}`, updateData);
  return response.data;
};

/**
 * Cancel an existing emergency incident
 * Backend: PUT /api/incidents/:id/cancel
 */
export const cancelIncident = async (id) => {
  const response = await api.put(`/incidents/${id}/cancel`);
  return response.data;
};

