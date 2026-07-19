const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Booking = require('../models/Booking');

// GET /api/stats — Dashboard summary statistics (uses Mongoose models)
router.get('/', async (req, res) => {
  try {
    const [drivers, vehicles, passengers, bookings] = await Promise.all([
      User.countDocuments({ role: 'driver' }),
      Vehicle.countDocuments(),
      User.countDocuments({ role: 'passenger' }),
      Booking.countDocuments(),
    ]);

    const availableVehicles = await Vehicle.countDocuments({ isAvailable: true });
    const pendingBookings   = await Booking.countDocuments({ status: 'pending' });
    const approvedBookings  = await Booking.countDocuments({ status: 'approved' });

    // Total revenue = sum of estimatedFare for approved bookings
    const revenueResult = await Booking.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, total: { $sum: '$estimatedFare' }, avgFare: { $avg: '$estimatedFare' } } }
    ]);

    res.json({
      drivers,
      vehicles,
      passengers,
      trips: bookings,
      routes: 0,
      activeDrivers:  drivers,
      completedTrips: approvedBookings,
      activeVehicles: availableVehicles,
      // Also expose the keys the admin panel expects:
      totalPassengers:   passengers,
      totalDrivers:      drivers,
      totalBookings:     bookings,
      pendingRequests:   pendingBookings,
      availableVehicles,
      totalRevenue: revenueResult[0]?.total || 0,
      avgFare:      Math.round(revenueResult[0]?.avgFare || 0),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
