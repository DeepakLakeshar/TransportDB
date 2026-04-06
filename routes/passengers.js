const express = require('express');
const router = express.Router();
const { getDB } = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const db = getDB();
    const passengers = await db.collection('passengers').find({}).toArray();
    res.json(passengers);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', async (req, res) => {
  try {
    const db = getDB();
    const result = await db.collection('passengers').insertOne(req.body);
    res.status(201).json({ success: true, insertedId: result.insertedId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const db = getDB();
    const { _id, ...updateData } = req.body;
    const result = await db.collection('passengers').updateOne(
      { passenger_id: req.params.id },
      { $set: updateData }
    );
    res.json({ success: true, matchedCount: result.matchedCount });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const db = getDB();
    const result = await db.collection('passengers').deleteOne({ passenger_id: req.params.id });
    res.json({ success: true, deletedCount: result.deletedCount });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;

