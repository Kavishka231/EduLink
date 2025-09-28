

import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import net from 'net';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
// Global request logger (debug)
app.use((req, res, next) => {
  const start = Date.now();
  console.log(`[REQ] ${req.method} ${req.originalUrl}`);
  res.on('finish', () => {
    console.log(`[RES] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now()-start}ms)`);
  });
  next();
});

// Routes
import authRoutes from './routes/authRoutes.js';
import resourceRoutes from './routes/resourceRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import forumRoutes from './routes/forumRoutes.js';
import replyRoutes from './routes/replyRoutes.js';
import voteRoutes from './routes/voteRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

app.use('/api/auth', authRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/forum', forumRoutes);
app.use('/api/replies', replyRoutes);
app.use('/api/votes', voteRoutes);
app.use('/api/notifications', notificationRoutes);

// Root route
app.get('/', (req, res) => {
  res.send('EduLink Backend API');
});

// Version/diagnostic endpoint
app.get('/__version', (req, res) => {
  res.json({
    versionTag: 'no-auth-debug-1',
    time: Date.now(),
    envPort: process.env.PORT || 5000,
    node: process.version
  });
});

// Config & startup logic with dynamic port fallback
const BASE_PORT = parseInt(process.env.PORT, 10) || 5000;
const MONGO_URI = process.env.MONGO_URI;

async function findAvailablePort(startPort, maxIncrements = 15) {
  function isPortFree(port) {
    return new Promise((resolve) => {
      const tester = net.createServer()
        .once('error', (err) => {
          if (err.code === 'EADDRINUSE') resolve(false); else resolve(false);
        })
        .once('listening', () => {
          tester.close(() => resolve(true));
        })
        .listen(port, '0.0.0.0');
    });
  }

  for (let i = 0; i <= maxIncrements; i++) {
    const candidate = startPort + i;
    /* eslint-disable no-await-in-loop */
    const free = await isPortFree(candidate);
    if (free) {
      if (i > 0) {
        console.warn(`⚠️  Requested port ${startPort} in use. Falling back to free port ${candidate}.`);
      }
      return candidate;
    }
  }
  console.warn(`⚠️  Could not find a free port in range ${startPort}-${startPort + maxIncrements}. Using requested port ${startPort} and may fail.`);
  return startPort;
}

async function start() {
  console.log('Starting backend...');
  console.log(`Desired base port: ${BASE_PORT}`);
  console.log(`Node version: ${process.version}`);
  console.log(`Connecting to MongoDB at: ${MONGO_URI}`);

  const PORT = await findAvailablePort(BASE_PORT);

  // Connect Mongo
  mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  const db = mongoose.connection;

  db.on('error', (err) => {
    console.error('❌ MongoDB connection error:', err);
  });

  db.once('open', () => {
    console.log('✅ MongoDB connected successfully');
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}${PORT !== BASE_PORT ? ' (fallback port)' : ''}`);
      console.log('Health: GET /__version  |  Test: GET /api/resources/open-test');
    });
  });
}

start().catch(err => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
