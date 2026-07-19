const mongoose = require('mongoose');

// Schema matches the 'drivers' collection in MongoDB Compass:
// Fields: _id, name, mobile, driverId, status, createdAt, updatedAt
const driverSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true },
    mobile:   { type: String, required: true, unique: true },
    driverId: { type: String },
    status:   { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  {
    timestamps: true,         // adds createdAt + updatedAt automatically
    collection: 'drivers',   // explicit collection name — must match Compass
  }
);

// Third argument 'drivers' ensures Mongoose NEVER auto-pluralizes or mangles the name
const Driver = mongoose.model('Driver', driverSchema, 'drivers');

module.exports = Driver;
