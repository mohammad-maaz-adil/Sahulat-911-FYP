const express = require('express');
const http = require('http');
const dotenv = require('dotenv');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');

// Import Routes
const opsRoutes = require('./routes/ops.routes');
const authRoutes = require('./routes/auth.routes');
const incidentRoutes = require('./routes/incident.routes');
const personnelRoutes = require('./routes/personnel.routes');
const unitsRoutes = require('./routes/units.routes');
const shiftsRoutes = require('./routes/shifts.routes');
const dataRoutes = require('./routes/data.routes');
const commsRoutes = require('./routes/comms.routes');
const requestsRoutes = require('./routes/requests.routes');
const disasterRoutes = require('./routes/disaster.routes');
const notificationRoutes = require('./routes/notification.routes');
const journeyRoutes = require('./routes/journey.routes');

const { checkEnv } = require('./config/env');
const { apiLimiter } = require('./middleware/rateLimiter');
const helmet = require('helmet');
const compression = require('compression');
const socketService = require('./utils/socket');

dotenv.config();
checkEnv();
connectDB();

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO
socketService.init(server);

app.use(helmet());
app.use(compression());
app.use('/api', apiLimiter);

app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']
}));

app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());
// === FIXED: Route Order ===
// Auth Routes MUST come first to prevent other /api routes from intercepting them

// Other Routes
app.use('/api/personnel', personnelRoutes);
app.use('/api/units', unitsRoutes);
app.use('/api/shifts', shiftsRoutes);
app.use('/api/comms', commsRoutes);
app.use('/api/requests', requestsRoutes);
app.use('/api/disaster', disasterRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/journeys', journeyRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/ops', opsRoutes);

// General /api routes should come last as they are broader
app.use('/api', incidentRoutes);
app.use('/api', dataRoutes);

app.get('/', (req, res) => {
  res.send('API is running...');
});

app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({ status: 'error', message: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Server & Socket.IO running on port ${PORT}`);
  });
}

module.exports = { app, server };