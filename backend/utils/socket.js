const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const Incident = require('../models/Incident');
const User = require('../models/User');
const Unit = require('../models/Unit');

let io;

// Map to track disconnection timeouts: userId -> timeoutId
const disconnectTimeouts = new Map();

module.exports = {
  init: (server) => {
    io = new Server(server, {
      cors: {
        origin: '*', // For production, specify the actual origins
        methods: ['GET', 'POST', 'PUT', 'DELETE']
      }
    });

    // Authentication middleware
    io.use((socket, next) => {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(); // Allow unauthenticated connections (e.g. citizens without accounts, or simple listeners)
      }
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key');
        socket.user = decoded; // attach user payload
        next();
      } catch (err) {
        console.error('Socket authentication failed', err.message);
        next(); // Proceed anyway, maybe they just have an expired token
      }
    });

    io.on('connection', (socket) => {
      console.log('Client connected:', socket.id);

      // If an authenticated user connects, clear any pending disconnect timeout and update session
      if (socket.user && socket.user.id) {
        const userId = socket.user.id;
        if (disconnectTimeouts.has(userId)) {
          console.log(`Clearing disconnect timeout for user ${userId}`);
          clearTimeout(disconnectTimeouts.get(userId));
          disconnectTimeouts.delete(userId);
        }

        // Fire-and-forget session heartbeat
        const Session = require('../models/Session');
        Session.updateOne(
          { userId: userId },
          { $set: { lastActivity: new Date(), createdAt: new Date() } },
          { upsert: true }
        ).catch(() => {});
      }

      // Join a specific room based on user ID or role
      socket.on('joinRoom', (room) => {
        socket.join(room);
        console.log(`Socket ${socket.id} joined room: ${room}`);
      });

      socket.on('leaveRoom', (room) => {
        socket.leave(room);
        console.log(`Socket ${socket.id} left room: ${room}`);
      });

      // Forward personnel live location updates to web dashboard (which listens to 'personnelLocationUpdated')
      socket.on('updateLocation', (data) => {
         io.emit('personnelLocationUpdated', data);
      });

      socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);

        if (socket.user && socket.user.id && socket.user.role === 'PENDING' && socket.user.department) {
          // It's a fleet personnel
          const userId = socket.user.id;
          console.log(`Personnel ${userId} disconnected. Starting 5 minute timeout.`);
          
          // Clear any existing timeout just in case
          if (disconnectTimeouts.has(userId)) {
            clearTimeout(disconnectTimeouts.get(userId));
          }

          // Start 5-minute timeout (300,000 ms)
          const timeoutId = setTimeout(async () => {
            console.log(`Personnel ${userId} 5-minute timeout reached. Checking for active missions.`);
            disconnectTimeouts.delete(userId);

            try {
              // Find any active mission assigned to this user
              const activeMission = await Incident.findOne({
                assignedUnit: userId,
                status: { $nin: ['REQUEST_COMPLETED', 'REQUEST_CLOSED', 'CANCELLED'] }
              });

              if (activeMission) {
                console.log(`Unassigning mission ${activeMission.id} from user ${userId} due to timeout.`);
                
                // Reset incident back to available
                activeMission.assignedUnit = null;
                activeMission.status = 'REQUEST_SUBMITTED';
                
                activeMission.timeline.forEach(t => t.current = false);
                activeMission.timeline.push({
                  state: 'REQUEST_SUBMITTED',
                  done: true,
                  current: true,
                  timestamp: new Date().toISOString()
                });
                await activeMission.save();

                // Reset personnel status
                const personnel = await User.findOne({ id: userId });
                if (personnel) {
                  personnel.status = 'Inactive';
                  await personnel.save();
                }

                // Reset unit status
                const unit = await Unit.findOne({ id: userId });
                if (unit) {
                  unit.status = 'Available';
                  await unit.save();
                }

                // Broadcast updates
                io.emit('incidentUpdated', activeMission);
                if (activeMission.reporterPhone) {
                  io.to(`user_${activeMission.reporterPhone}`).emit('incidentStatusChanged', activeMission);
                }
              }
            } catch (err) {
              console.error('Error during personnel timeout processing:', err);
            }
          }, 5 * 60 * 1000); // 5 minutes

          disconnectTimeouts.set(userId, timeoutId);
        }
      });
    });

    return io;
  },
  getIO: () => {
    if (!io) {
      throw new Error('Socket.io not initialized!');
    }
    return io;
  }
};
