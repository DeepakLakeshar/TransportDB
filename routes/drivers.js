const express = require('express');
const router = express.Router();
const Driver = require('../models/Driver');

// GET /api/drivers — All drivers from 'drivers' collection
router.get('/', async (req, res) => {
  try {
    const drivers = await Driver.find();
    res.json(drivers);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/drivers/:id — Single driver
router.get('/:id', async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);
    if (!driver) return res.status(404).json({ error: 'Driver not found' });
    res.json(driver);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/drivers — Create new driver → saves to 'drivers' collection
router.post('/', async (req, res) => {
  try {
    const { name, mobile, driverId, status } = req.body;
    if (!name || !mobile) return res.status(400).json({ error: 'Name and mobile are required' });
    const exists = await Driver.findOne({ mobile });
    if (exists) return res.status(400).json({ error: 'Mobile already registered' });
    const driver = await Driver.create({ name, mobile, driverId, status });
    res.status(201).json({ success: true, driver });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/drivers/:id — Update driver
router.put('/:id', async (req, res) => {
  try {
    const { _id, ...updateData } = req.body;
    const driver = await Driver.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true }
    );
    if (!driver) return res.status(404).json({ error: 'Driver not found' });
    res.json({ success: true, driver });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/drivers/:id — Delete driver
router.delete('/:id', async (req, res) => {
  try {
    const result = await Driver.findByIdAndDelete(req.params.id);
    if (!result) return res.status(404).json({ error: 'Driver not found' });
    res.json({ success: true, deletedCount: 1 });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
