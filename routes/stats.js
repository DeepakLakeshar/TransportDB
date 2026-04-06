const express = require('express');
const router = express.Router();
const { getDB } = require('../config/db');

// GET /api/stats — Dashboard summary statistics
router.get('/', async (req, res) => {
  try {
    const db = getDB();
    const [drivers, vehicles, passengers, trips, routes] = await Promise.all([
      db.collection('drivers').countDocuments(),
      db.collection('vehicles').countDocuments(),
      db.collection('passengers').countDocuments(),
      db.collection('trips').countDocuments(),
      db.collection('routes').countDocuments(),
    ]);

    const revenueResult = await db.collection('trips').aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$fare' }, avgFare: { $avg: '$fare' } } }
    ]).toArray();

    const activeDrivers  = await db.collection('drivers').countDocuments({ status: 'active' });
    const completedTrips = await db.collection('trips').countDocuments({ status: 'completed' });
    const activeVehicles = await db.collection('vehicles').countDocuments({ status: 'active' });

    res.json({
      drivers, vehicles, passengers, trips, routes,
      activeDrivers, completedTrips, activeVehicles,
      totalRevenue: revenueResult[0]?.total || 0,
      avgFare: Math.round(revenueResult[0]?.avgFare || 0)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
