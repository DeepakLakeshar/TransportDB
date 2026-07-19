const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Note: useNewUrlParser / useUnifiedTopology removed in Mongoose v9+
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`✅ Database: ${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

// Returns the native MongoDB Db object (used by routes that call getDB())
const getDB = () => mongoose.connection.db;

module.exports = connectDB;
module.exports.getDB = getDB;
