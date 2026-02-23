// ============================================================
// routes/leaves.js - Leave request routes (CRUD operations)
// ============================================================

const express = require('express');
const router = express.Router();
const Leave = require('../models/Leave');
const authMiddleware = require('../middleware/auth');

// ---- GET ALL LEAVES (for admin) or MY LEAVES (for employee) ----
// GET /api/leaves
router.get('/', authMiddleware, async (req, res) => {
  try {
    let leaves;

    if (req.user.role === 'admin' || req.user.role === 'manager') {
      // Admins see all leaves
      leaves = await Leave.find()
        .populate('employee', 'name email department')
        .sort({ createdAt: -1 });
    } else {
      // Employees see only their own
      leaves = await Leave.find({ employee: req.user.userId })
        .sort({ createdAt: -1 });
    }

    res.json(leaves);
  } catch (error) {
    console.error('Get leaves error:', error);
    res.status(500).json({ message: 'Failed to fetch leaves' });
  }
});

// ---- APPLY FOR LEAVE ----
// POST /api/leaves
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;

    // Calculate number of days
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    const leave = new Leave({
      employee: req.user.userId,
      leaveType,
      startDate,
      endDate,
      numberOfDays: days,
      reason,
      status: 'pending'
    });

    await leave.save();
    await leave.populate('employee', 'name email department');

    res.status(201).json({
      message: 'Leave application submitted successfully',
      leave
    });
  } catch (error) {
    console.error('Apply leave error:', error);
    res.status(500).json({ message: 'Failed to submit leave application' });
  }
});

// ---- UPDATE LEAVE STATUS (admin only) ----
// PUT /api/leaves/:id/status
router.put('/:id/status', authMiddleware, async (req, res) => {
  try {
    // Only admins/managers can approve or reject
    if (req.user.role === 'employee') {
      return res.status(403).json({ message: 'Not authorized to update leave status' });
    }

    const { status, adminComment } = req.body;

    const leave = await Leave.findByIdAndUpdate(
      req.params.id,
      {
        status,
        adminComment,
        reviewedAt: new Date(),
        reviewedBy: req.user.userId
      },
      { new: true }
    ).populate('employee', 'name email department');

    if (!leave) {
      return res.status(404).json({ message: 'Leave not found' });
    }

    res.json({ message: `Leave ${status} successfully`, leave });
  } catch (error) {
    console.error('Update leave status error:', error);
    res.status(500).json({ message: 'Failed to update leave status' });
  }
});

// ---- DELETE/CANCEL LEAVE ----
// DELETE /api/leaves/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({ message: 'Leave not found' });
    }

    // Only the employee who applied or admin can delete
    if (leave.employee.toString() !== req.user.userId && req.user.role === 'employee') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Can only cancel pending leaves
    if (leave.status !== 'pending') {
      return res.status(400).json({ message: 'Can only cancel pending leave requests' });
    }

    await leave.deleteOne();
    res.json({ message: 'Leave cancelled successfully' });
  } catch (error) {
    console.error('Delete leave error:', error);
    res.status(500).json({ message: 'Failed to cancel leave' });
  }
});

module.exports = router;
