const express = require('express');
const router = express.Router();
const User = require('../models/User');

// GET /api/passengers — All passengers (role: passenger in users collection)
router.get('/', async (req, res) => {
  try {
    const passengers = await User.find({ role: 'passenger' }).select('-password');
    res.json(passengers);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/passengers — Create new passenger
router.post('/', async (req, res) => {
  try {
    const { name, mobile, password } = req.body;
    if (!mobile) return res.status(400).json({ error: 'Mobile is required' });
    const exists = await User.findOne({ mobile });
    if (exists) return res.status(400).json({ error: 'Mobile already registered' });
    const passenger = await User.create({
      name: name || 'Passenger',
      mobile,
      password: password || 'pass1234',
      role: 'passenger',
      isApproved: true
    });
    res.status(201).json({ success: true, passenger: { _id: passenger._id, name: passenger.name, mobile: passenger.mobile, role: passenger.role } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/passengers/:id — Update passenger
router.put('/:id', async (req, res) => {
  try {
    const { password, role, _id, ...updateData } = req.body;
    const result = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'passenger' },
      { $set: updateData },
      { new: true }
    ).select('-password');
    if (!result) return res.status(404).json({ error: 'Passenger not found' });
    res.json({ success: true, passenger: result });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/passengers/:id — Delete passenger
router.delete('/:id', async (req, res) => {
  try {
    const result = await User.findOneAndDelete({ _id: req.params.id, role: 'passenger' });
    if (!result) return res.status(404).json({ error: 'Passenger not found' });
    res.json({ success: true, deletedCount: 1 });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
