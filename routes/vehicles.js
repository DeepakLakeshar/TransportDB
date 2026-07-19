const express = require('express');
const router = express.Router();
const Vehicle = require('../models/Vehicle');

// GET /api/vehicles — All vehicles
router.get('/', async (req, res) => {
  try {
    const vehicles = await Vehicle.find();
    res.json(vehicles);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/vehicles/:id — Single vehicle
router.get('/:id', async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
    res.json(vehicle);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/vehicles — Create new vehicle
router.post('/', async (req, res) => {
  try {
    const { name, type, plateNumber } = req.body;
    if (!name || !plateNumber) return res.status(400).json({ error: 'Name and plate number are required' });
    const vehicle = await Vehicle.create({ name, type, plateNumber });
    res.status(201).json({ success: true, vehicle });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/vehicles/:id — Update vehicle
router.put('/:id', async (req, res) => {
  try {
    const { _id, ...updateData } = req.body;
    const vehicle = await Vehicle.findByIdAndUpdate(req.params.id, { $set: updateData }, { new: true });
    if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
    res.json({ success: true, vehicle });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/vehicles/:id — Delete vehicle
router.delete('/:id', async (req, res) => {
  try {
    const result = await Vehicle.findByIdAndDelete(req.params.id);
    if (!result) return res.status(404).json({ error: 'Vehicle not found' });
    res.json({ success: true, deletedCount: 1 });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
