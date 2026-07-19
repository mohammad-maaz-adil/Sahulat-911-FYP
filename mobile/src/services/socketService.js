import { io } from 'socket.io-client';
import Config from '../config/env';
import { getCurrentLocation } from '../utils/location';

// Singleton socket instance
let socket = null;

export const initSocket = (token) => {
  if (!socket) {
    // API_URL contains '/api' at the end, but socket.io needs the base URL
    const socketUrl = Config.API_URL.replace(/\/api$/, '');
    
    socket = io(socketUrl, {
      auth: { token },
      autoConnect: true,
      transports: ['websocket'],
    });

    socket.on('connect', () => {
      console.log('Socket.IO Connected:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('Socket.IO Disconnected');
    });
  }
  return socket;
};

export const getSocket = () => {
  if (!socket) {
    console.warn('Socket not initialized. Call initSocket(token) first.');
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

let liveLocationInterval = null;

export const startLiveLocationStream = (incidentId) => {
  if (liveLocationInterval) clearInterval(liveLocationInterval);
  
  liveLocationInterval = setInterval(async () => {
    try {
      const loc = await getCurrentLocation();
      if (loc && socket) {
        socket.emit('updateLocation', {
          incidentId,
          coordinates: loc.coordinates,
        });
      }
    } catch (err) {
      console.log('Location stream error:', err);
    }
  }, 5000);
};

export const stopLiveLocationStream = () => {
  if (liveLocationInterval) {
    clearInterval(liveLocationInterval);
    liveLocationInterval = null;
  }
};
