const express = require('express');
const router = express.Router();
const { getDB } = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const db = getDB();
    const routes = await db.collection('routes').find({}).toArray();
    res.json(routes);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', async (req, res) => {
  try {
    const db = getDB();
    const result = await db.collection('routes').insertOne(req.body);
    res.status(201).json({ success: true, insertedId: result.insertedId });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
