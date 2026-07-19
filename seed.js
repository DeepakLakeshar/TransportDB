require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const connectDB = require('./config/db');

const seedAdmin = async () => {
  try {
    await connectDB();

    const adminMobile = process.env.ADMIN_MOBILE || '9999999999';
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

    // Check if admin already exists
    const adminExists = await User.findOne({ mobile: adminMobile });

    if (adminExists) {
      console.log('✅ Admin user already exists');
    } else {
      await User.create({
        name: 'System Admin',
        mobile: adminMobile,
        password: adminPassword,
        role: 'admin',
        isApproved: true
      });
      console.log('✅ Admin created');
    }

    process.exit();
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    process.exit(1);
  }
};

seedAdmin();
