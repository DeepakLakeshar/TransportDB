const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  passengerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  passengerName: String,
  passengerMobile: String,
  pickupLocation: {
    type: String,
    required: true,
  },
  dropLocation: {
    type: String,
    required: true,
  },
  distance: {
    type: Number,
    required: true,
  },
  vehicleType: {
    type: String,
    required: true,
  },
  estimatedFare: Number,
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  driverName: String,
  driverPhone: String,
  assignedVehicle: String,
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Auto calculate estimated fare before validation
bookingSchema.pre('validate', function () {
  if (this.distance) {
    this.estimatedFare = this.distance * 10;
  }
});

// Explicit collection name 'bookings' — matches MongoDB Compass exactly
module.exports = mongoose.model('Booking', bookingSchema, 'bookings');
