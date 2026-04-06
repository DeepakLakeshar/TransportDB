const express = require('express');
const cors = require('cors');
const path = require('path');
const { connectDB } = require('./config/db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api/seed',       require('./routes/seed'));
app.use('/api/stats',      require('./routes/stats'));
app.use('/api/drivers',    require('./routes/drivers'));
app.use('/api/vehicles',   require('./routes/vehicles'));
app.use('/api/passengers', require('./routes/passengers'));
app.use('/api/trips',      require('./routes/trips'));
app.use('/api/routes',     require('./routes/routesList'));
app.use('/api/analytics',  require('./routes/analytics'));
app.use('/api/queries',    require('./routes/queries'));
app.use('/api/execute',    require('./routes/execute'));


// Serve frontend
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`\n🚗 Transport Management System`);
    console.log(`🌐 Dashboard: http://localhost:${PORT}`);
    console.log(`📡 API Base:  http://localhost:${PORT}/api`);
    console.log(`\n💡 First time? Click "Seed Database" in the dashboard.\n`);
  });
}).catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
