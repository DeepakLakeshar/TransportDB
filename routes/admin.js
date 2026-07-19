const express = require('express');
const router = require('express').Router();
const { protect, adminOnly } = require('../middleware/auth');
const User = require('../models/User');
const Driver = require('../models/Driver');
const Booking = require('../models/Booking');
const Vehicle = require('../models/Vehicle');

router.use(protect, adminOnly);

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const [totalPassengers, totalDrivers, totalBookings, pendingRequests, availableVehicles] = await Promise.all([
      User.countDocuments({ role: 'passenger' }),
      Driver.countDocuments(),           // count from 'drivers' collection
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'pending' }),
      Vehicle.countDocuments({ isAvailable: true }),
    ]);
    res.json({ totalPassengers, totalDrivers, totalBookings, pendingRequests, availableVehicles });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/requests
router.get('/requests', async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/drivers — reads from 'drivers' collection (Compass visible)
router.get('/drivers', async (req, res) => {
  try {
    const drivers = await Driver.find().sort({ createdAt: -1 });
    res.json(drivers);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/drivers — writes to 'drivers' collection AND 'users' (for login auth)
router.post('/drivers', async (req, res) => {
  try {
    const { name, mobile } = req.body;
    // Check duplicates in both collections
    const existsUser   = await User.findOne({ mobile });
    const existsDriver = await Driver.findOne({ mobile });
    if (existsUser || existsDriver)
      return res.status(400).json({ success: false, message: 'Mobile already registered' });

    // Write to 'drivers' collection (visible in Compass)
    const driver = await Driver.create({ name, mobile, status: 'active' });

    // Also write to 'users' so the driver can log in
    await User.create({ name, mobile, password: 'driver123', role: 'driver', isApproved: true });

    res.status(201).json({ success: true, driver });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/admin/drivers/:id — deletes from 'drivers' collection + 'users'
router.delete('/drivers/:id', async (req, res) => {
  try {
    const driver = await Driver.findByIdAndDelete(req.params.id);
    if (driver) await User.findOneAndDelete({ mobile: driver.mobile, role: 'driver' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/passengers
router.get('/passengers', async (req, res) => {
  try {
    const passengers = await User.find({ role: 'passenger' }).select('-password');
    res.json(passengers);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/admin/passengers/:id
router.delete('/passengers/:id', async (req, res) => {
  try {
    await User.findOneAndDelete({ _id: req.params.id, role: 'passenger' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/vehicles
router.get('/vehicles', async (req, res) => {
  try {
    const vehicles = await Vehicle.find();
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/vehicles
router.post('/vehicles', async (req, res) => {
  try {
    const { name, plateNumber, type } = req.body;
    const vehicle = await Vehicle.create({ name, plateNumber, type });
    res.status(201).json({ success: true, vehicle });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/admin/vehicles/:id
router.delete('/vehicles/:id', async (req, res) => {
  try {
    await Vehicle.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/admin/bookings/:id/approve
router.patch('/bookings/:id/approve', async (req, res) => {
  try {
    const { driverId, assignedVehicle } = req.body;
    if (!driverId) return res.status(400).json({ success: false, message: 'Driver must be selected' });

    // Look up driver from 'drivers' collection first, fall back to 'users'
    let driver = await Driver.findById(driverId);
    if (!driver) driver = await User.findById(driverId);
    if (!driver) return res.status(404).json({ success: false, message: 'Driver not found' });

    const booking = await Booking.findByIdAndUpdate(req.params.id, {
      status: 'approved',
      driverName: driver.name,
      driverPhone: driver.mobile,
      assignedVehicle: assignedVehicle || '',
    }, { new: true });

    console.log('📱 Driver notified:', driver.name, driver.mobile, '→ Passenger:', booking.passengerName);
    res.json({ success: true, booking });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/admin/bookings/:id/reject
router.patch('/bookings/:id/reject', async (req, res) => {
  try {
    await Booking.findByIdAndUpdate(req.params.id, { status: 'rejected' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
