const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '30d' });

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { name, mobile, password, role = 'passenger' } = req.body;
  try {
    const exists = await User.findOne({ mobile });
    if (exists) return res.status(400).json({ success: false, message: 'Mobile already registered' });
    const user = await User.create({ name, mobile, password, role, isApproved: true });
    if (user) res.status(201).json({ success: true, message: 'Registered successfully' });
    else res.status(400).json({ success: false, message: 'Invalid user data' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { mobile, password } = req.body;
  try {
    // Admin via env credentials (no DB needed)
    if (mobile === process.env.ADMIN_MOBILE && password === process.env.ADMIN_PASSWORD) {
      return res.json({
        success: true,
        id: 'admin',
        name: 'Admin',
        mobile,
        role: 'admin',
        token: generateToken({ id: 'admin', role: 'admin', mobile }),
      });
    }
    // Passenger DB lookup
    const user = await User.findOne({ mobile });
    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    if (await user.matchPassword(password)) {
      res.json({
        success: true,
        _id: user._id,
        name: user.name,
        mobile: user.mobile,
        role: user.role,
        token: generateToken({ id: user._id, role: user.role }),
      });
    } else {
      res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
