const express = require('express');
const router = express.Router();
const { getDB } = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const db = getDB();
    const trips = await db.collection('trips').find({}).sort({ "pickup.timestamp": -1 }).toArray();
    res.json(trips);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', async (req, res) => {
  try {
    const db = getDB();
    const result = await db.collection('trips').insertOne(req.body);
    res.status(201).json({ success: true, insertedId: result.insertedId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const db = getDB();
    const { _id, ...updateData } = req.body;
    const result = await db.collection('trips').updateOne(
      { trip_id: req.params.id },
      { $set: updateData }
    );
    res.json({ success: true, matchedCount: result.matchedCount });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const db = getDB();
    const result = await db.collection('trips').deleteOne({ trip_id: req.params.id });
    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
