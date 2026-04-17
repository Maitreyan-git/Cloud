require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');

// Database and Models
const { connectDB, sequelize } = require('./config/db');
const { User, FileMetadata, Metric, Alert, initModels } = require('./models');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

// Connect to MySQL
connectDB();

// Middleware
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(morgan('dev'));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/files', require('./routes/files'));
app.use('/api/metrics', require('./routes/metrics'));
app.use('/api/alerts', require('./routes/alerts'));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    server: 'Cloud App API',
    environment: process.env.NODE_ENV || 'development',
  });
});

// Real-time CPU Monitoring via Socket.IO
const si = require('systeminformation');
let monitoringInterval = null;

io.on('connection', (socket) => {
  console.log(`✅ Client connected: ${socket.id}`);

  socket.on('start-monitoring', async () => {
    console.log(`📊 Monitoring started for: ${socket.id}`);
    
    if (monitoringInterval) clearInterval(monitoringInterval);

    monitoringInterval = setInterval(async () => {
      try {
        const [cpu, mem, load, processes] = await Promise.all([
          si.currentLoad(),
          si.mem(),
          si.cpuTemperature(),
          si.processes(),
        ]);

        const metrics = {
          timestamp: new Date().toISOString(),
          cpu: {
            totalLoad: parseFloat(cpu.currentLoad.toFixed(2)),
            userLoad: parseFloat(cpu.currentLoadUser.toFixed(2)),
            systemLoad: parseFloat(cpu.currentLoadSystem.toFixed(2)),
            cores: cpu.cpus.map((c, i) => ({
              core: i + 1,
              load: parseFloat(c.load.toFixed(2)),
            })),
          },
          memory: {
            total: mem.total,
            used: mem.used,
            free: mem.free,
            usedPercent: parseFloat(((mem.used / mem.total) * 100).toFixed(2)),
          },
          temperature: load.main || 0,
          topProcesses: processes.list
            .sort((a, b) => b.cpu - a.cpu)
            .slice(0, 5)
            .map((p) => ({
              name: p.name,
              cpu: parseFloat(p.cpu.toFixed(2)),
              mem: parseFloat(p.mem.toFixed(2)),
            })),
          isSpiking: cpu.currentLoad > 80,
        };

        socket.emit('metrics', metrics);

        // Save to DB if spiking
        if (metrics.isSpiking) {
          try {
            await Metric.create({
              cpuLoad: metrics.cpu.totalLoad,
              memoryUsed: metrics.memory.usedPercent,
              isSpiking: true,
              topProcesses: metrics.topProcesses,
            });

            // Create alert
            await Alert.create({
              type: 'CPU_SPIKE',
              message: `CPU spike detected: ${metrics.cpu.totalLoad}%`,
              value: metrics.cpu.totalLoad,
              threshold: 80,
            });
          } catch (dbErr) {
            console.error('Error saving metrics:', dbErr);
          }
        }
      } catch (err) {
        console.error('Error collecting metrics:', err);
        socket.emit('error', { message: 'Error collecting metrics' });
      }
    }, 2000); // Collect metrics every 2 seconds
  });

  socket.on('stop-monitoring', () => {
    if (monitoringInterval) {
      clearInterval(monitoringInterval);
      monitoringInterval = null;
      console.log(`⏹️  Monitoring stopped for: ${socket.id}`);
    }
  });

  socket.on('disconnect', () => {
    if (monitoringInterval) {
      clearInterval(monitoringInterval);
      monitoringInterval = null;
    }
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});

// Initialize database and sync models
const startServer = async () => {
  try {
    await initModels(sequelize);
    
    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📊 WebSocket ready for real-time monitoring`);
    });
  } catch (err) {
    console.error('❌ Server startup error:', err.message);
    process.exit(1);
  }
};

startServer();

module.exports = app;
