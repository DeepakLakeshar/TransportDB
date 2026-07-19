const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Booking = require('../models/Booking');

router.use(protect);

// POST /api/booking
router.post('/', async (req, res) => {
  try {
    const {
      pickupLocation,
      dropLocation,
      distance,
      startDate,
      endDate,
      vehicleType,
    } = req.body;

    const booking = await Booking.create({
      passengerId: req.user._id,
      passengerName: req.user.name,
      passengerMobile: req.user.mobile,
      pickupLocation,
      dropLocation,
      distance,
      startDate,
      endDate,
      vehicleType,
      status: 'pending',
    });

    res.status(201).json({ success: true, booking });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/booking/my
router.get('/my', async (req, res) => {
  try {
    const bookings = await Booking.find({ passengerId: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
