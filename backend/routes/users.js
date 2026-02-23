// ============================================================
// routes/users.js - User management routes
// ============================================================

const express = require('express');
const router = express.Router();
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');

// ---- GET ALL USERS (admin only) ----
// GET /api/users
router.get('/', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    // Never return passwords!
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

// ---- GET MY PROFILE ----
// GET /api/users/me
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Failed to fetch profile' });
  }
});

// ---- UPDATE LEAVE BALANCE (admin only) ----
// PUT /api/users/:id/balance
router.put('/:id/balance', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }

    const { annualLeave, sickLeave, casualLeave } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { 'leaveBalance.annual': annualLeave, 'leaveBalance.sick': sickLeave, 'leaveBalance.casual': casualLeave },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'Leave balance updated', user });
  } catch (error) {
    console.error('Update balance error:', error);
    res.status(500).json({ message: 'Failed to update leave balance' });
  }
});

module.exports = router;
