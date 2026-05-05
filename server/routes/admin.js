const express = require('express');
const router = express.Router();
const Reservation = require('../models/Reservation');
const Table = require('../models/Table');
const User = require('../models/User');
const { protect, admin } = require('../middleware/auth');

// GET /api/admin/stats
router.get('/stats', protect, admin, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const [totalToday, upcoming, totalAll, cancelled, activeTables] = await Promise.all([
      Reservation.countDocuments({ date: today, status: 'confirmed' }),
      Reservation.countDocuments({ date: { $gte: today }, status: 'confirmed' }),
      Reservation.countDocuments(),
      Reservation.countDocuments({ status: 'cancelled' }),
      Table.countDocuments({ isActive: true }),
    ]);
    res.json({
      success: true,
      data: {
        todayReservations: totalToday,
        upcomingReservations: upcoming,
        totalReservations: totalAll,
        cancellationRate: totalAll ? ((cancelled / totalAll) * 100).toFixed(1) : 0,
        activeTables,
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/users
router.get('/users', protect, admin, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ success: true, data: users, total: users.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
