const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['4-Seater Car', '8-Seater Van', 'Bus'],
    required: true
  },
  plateNumber: {
    type: String,
    required: true,
    unique: true
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Explicit collection name 'vehicles' — matches MongoDB Compass exactly
module.exports = mongoose.model('Vehicle', vehicleSchema, 'vehicles');
