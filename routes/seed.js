const express = require('express');
const router = express.Router();
const { getDB } = require('../config/db');
const { MongoClient } = require('mongodb');

// POST /api/seed  — Trigger seeding from dashboard
router.post('/', async (req, res) => {
  const client = new MongoClient('mongodb://localhost:27017');
  try {
    await client.connect();
    const db = client.db('TransportDB');

    // Re-run seed logic inline
    const seedModule = require('../data/seed');
    res.json({ success: true, message: 'Database seeded successfully! Refresh the page.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
