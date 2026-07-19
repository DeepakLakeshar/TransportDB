const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const Booking = require('../models/Booking');

router.use(protect);

// POST /api/passenger/request
router.post('/request', async (req, res) => {
  try {
    const { pickupLocation, dropLocation, distance, vehicleType } = req.body;
    const estimatedFare = distance * 10;

    const booking = await Booking.create({
      passengerId: req.user._id,
      passengerName: req.user.name,
      passengerMobile: req.user.mobile,
      pickupLocation,
      dropLocation,
      distance,
      vehicleType,
      estimatedFare,
      status: 'pending',
    });

    res.status(201).json({ success: true, booking, message: 'Ride request submitted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/passenger/bookings
router.get('/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find({ passengerId: req.user._id }).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/passenger/profile
router.get('/profile', async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
