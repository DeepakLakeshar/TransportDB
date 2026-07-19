const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');

// POST /api/bookings — Passenger submits a ride request
router.post('/', async (req, res) => {
  try {
    const {
      passengerId, passengerName, passengerMobile,
      pickupLocation, dropLocation, distance, vehicleType,
      // legacy field aliases (from older frontend)
      passenger_id, passenger_name, passenger_mobile,
      pickup, drop, distance_km, vehicle_type
    } = req.body;

    // Support both field naming conventions
    const resolvedPassengerId   = passengerId   || passenger_id;
    const resolvedPickup        = pickupLocation || pickup;
    const resolvedDrop          = dropLocation   || drop;
    const resolvedDistance      = distance       || distance_km;
    const resolvedVehicleType   = vehicleType    || vehicle_type;
    const resolvedPassengerName = passengerName  || passenger_name || 'Passenger';
    const resolvedMobile        = passengerMobile || passenger_mobile || '';

    if (!resolvedPassengerId || !resolvedPickup || !resolvedDrop || !resolvedDistance || !resolvedVehicleType) {
      return res.status(400).json({ success: false, error: 'Required fields missing' });
    }

    const booking = await Booking.create({
      passengerId:    resolvedPassengerId,
      passengerName:  resolvedPassengerName,
      passengerMobile: resolvedMobile,
      pickupLocation: resolvedPickup,
      dropLocation:   resolvedDrop,
      distance:       Number(resolvedDistance),
      vehicleType:    resolvedVehicleType,
      status:         'pending',
    });

    res.status(201).json({ success: true, booking_id: booking._id, booking });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/bookings — Admin: all bookings
router.get('/', async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/bookings/my/:passengerId — Passenger: own bookings
router.get('/my/:passengerId', async (req, res) => {
  try {
    const bookings = await Booking.find({ passengerId: req.params.passengerId })
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
