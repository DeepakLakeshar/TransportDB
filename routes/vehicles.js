const express = require('express');
const router = express.Router();
const { getDB } = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const db = getDB();
    const vehicles = await db.collection('vehicles').find({}).toArray();
    res.json(vehicles);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const db = getDB();
    const vehicle = await db.collection('vehicles').findOne({ vehicle_id: req.params.id });
    if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
    res.json(vehicle);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', async (req, res) => {
  try {
    const db = getDB();
    const result = await db.collection('vehicles').insertOne(req.body);
    res.status(201).json({ success: true, insertedId: result.insertedId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const db = getDB();
    const { _id, ...updateData } = req.body;
    const result = await db.collection('vehicles').updateOne(
      { vehicle_id: req.params.id },
      { $set: updateData }
    );
    res.json({ success: true, matchedCount: result.matchedCount });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const db = getDB();
    const result = await db.collection('vehicles').deleteOne({ vehicle_id: req.params.id });
    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
