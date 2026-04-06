const express = require('express');
const router = express.Router();
const { getDB } = require('../config/db');

// GET /api/analytics/revenue — Revenue by route
router.get('/revenue', async (req, res) => {
  try {
    const db = getDB();
    const data = await db.collection('trips').aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: '$route_id', totalRevenue: { $sum: '$fare' }, tripCount: { $sum: 1 }, avgFare: { $avg: '$fare' } } },
      { $sort: { totalRevenue: -1 } }
    ]).toArray();
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/analytics/trips — Trip status distribution
router.get('/trips', async (req, res) => {
  try {
    const db = getDB();
    const data = await db.collection('trips').aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]).toArray();
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/analytics/drivers — Top drivers by earnings
router.get('/drivers', async (req, res) => {
  try {
    const db = getDB();
    const data = await db.collection('trips').aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: '$driver_id', totalEarnings: { $sum: '$fare' }, totalTrips: { $sum: 1 } } },
      { $sort: { totalEarnings: -1 } },
      { $limit: 10 }
    ]).toArray();
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/analytics/payment — Payment method breakdown
router.get('/payment', async (req, res) => {
  try {
    const db = getDB();
    const data = await db.collection('trips').aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: '$payment.method', count: { $sum: 1 }, total: { $sum: '$fare' } } },
      { $sort: { count: -1 } }
    ]).toArray();
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/analytics/vehicles — Vehicle type revenue
router.get('/vehicles', async (req, res) => {
  try {
    const db = getDB();
    const data = await db.collection('trips').aggregate([
      { $match: { status: 'completed' } },
      { $lookup: { from:'vehicles', localField:'vehicle_id', foreignField:'vehicle_id', as:'vehicleInfo' } },
      { $unwind: '$vehicleInfo' },
      { $group: { _id: '$vehicleInfo.type', totalRevenue: { $sum: '$fare' }, count: { $sum: 1 } } },
      { $sort: { totalRevenue: -1 } }
    ]).toArray();
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
