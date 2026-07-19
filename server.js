require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

const app = express();

// Middleware
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());
app.use(express.static('public')); // serve frontend

// Connect DB
connectDB();

// ── Auth & user routes (JWT-based) ──────────────────────────────────
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/users',     require('./routes/users'));
app.use('/api/booking',   require('./routes/booking'));
app.use('/api/passenger', require('./routes/passenger'));

// ── Core data routes (native MongoDB via getDB) ──────────────────────
app.use('/api/drivers',    require('./routes/drivers'));
app.use('/api/vehicles',   require('./routes/vehicles'));
app.use('/api/passengers', require('./routes/passengers'));
app.use('/api/trips',      require('./routes/trips'));
app.use('/api/routes',     require('./routes/routesList'));
app.use('/api/bookings',   require('./routes/bookings'));

// ── Dashboard & analytics routes ────────────────────────────────────
app.use('/api/stats',      require('./routes/stats'));
app.use('/api/analytics',  require('./routes/analytics'));

// ── Admin approval routes ─────────────────────────────────────────
app.use('/api/admin',      require('./routes/admin'));

// ── Queries demo & seed ────────────────────────────────────────────
app.use('/api/queries',    require('./routes/queries'));
app.use('/api/seed',       require('./routes/seed'));

// ── Health check ───────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    dbName: mongoose.connection.name,
    timestamp: new Date().toISOString()
  });
});

// ── SSE Live Sync ──────────────────────────────────────────────────
app.get('/api/live', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  if (mongoose.connection.readyState === 1) {
    const changeStream = mongoose.connection.collection('bookings').watch();
    changeStream.on('change', (change) => {
      res.write(`data: ${JSON.stringify({ type: 'update', change })}\n\n`);
    });
    req.on('close', () => { changeStream.close(); });
  }
});

// ── Serve frontend for all non-API routes (no-cache so browser always gets new file) ──
app.get('*', (req, res) => {
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.set('Pragma', 'no-cache');
  res.sendFile(__dirname + '/public/index.html');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
