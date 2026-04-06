const express = require('express');
const router = express.Router();
const { getDB } = require('../config/db');
const { ObjectId } = require('mongodb');

// GET /api/drivers — All drivers
router.get('/', async (req, res) => {
  try {
    const db = getDB();
    const drivers = await db.collection('drivers').find({}).toArray();
    res.json(drivers);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/drivers/:id — Single driver
router.get('/:id', async (req, res) => {
  try {
    const db = getDB();
    const driver = await db.collection('drivers').findOne({ driver_id: req.params.id });
    if (!driver) return res.status(404).json({ error: 'Driver not found' });
    res.json(driver);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/drivers — Create new driver
router.post('/', async (req, res) => {
  try {
    const db = getDB();
    const result = await db.collection('drivers').insertOne(req.body);
    res.status(201).json({ success: true, insertedId: result.insertedId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/drivers/:id — Update driver
router.put('/:id', async (req, res) => {
  try {
    const db = getDB();
    const { _id, ...updateData } = req.body;
    const result = await db.collection('drivers').updateOne(
      { driver_id: req.params.id },
      { $set: updateData }
    );
    res.json({ success: true, matchedCount: result.matchedCount });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/drivers/:id — Delete driver
router.delete('/:id', async (req, res) => {
  try {
    const db = getDB();
    const result = await db.collection('drivers').deleteOne({ driver_id: req.params.id });
    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
