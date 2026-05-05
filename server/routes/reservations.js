const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Reservation = require('../models/Reservation');
const Table = require('../models/Table');
const { protect, admin } = require('../middleware/auth');

const SLOT_DURATION_MS = 90 * 60 * 1000;

function generateBookingId() {
  return 'BK-' + Math.random().toString(36).slice(2, 9).toUpperCase();
}

function toTimestamp(date, time) {
  return new Date(`${date}T${time}:00`).getTime();
}

// GET /api/reservations  (admin – all reservations, paginated)
router.get('/', protect, admin, async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 10);
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.date) filter.date = req.query.date;

    const total = await Reservation.countDocuments(filter);
    const reservations = await Reservation.find(filter)
      .populate('userId', 'name email')
      .populate('tableId', 'name capacity')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({ success: true, data: reservations, page, limit, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/reservations/my  (current user's reservations)
router.get('/my', protect, async (req, res) => {
  try {
    const filter = { userId: req.user._id };
    if (req.query.status && req.query.status !== 'all') filter.status = req.query.status;
    const reservations = await Reservation.find(filter)
      .populate('tableId', 'name capacity description')
      .sort({ date: -1, timeSlot: -1 });
    res.json({ success: true, data: reservations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/reservations  (create)
router.post('/', protect, [
  body('tableId').notEmpty().withMessage('Table ID required'),
  body('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be YYYY-MM-DD'),
  body('timeSlot').matches(/^\d{2}:\d{2}$/).withMessage('Time must be HH:MM'),
  body('partySize').isInt({ min: 1, max: 6 }).withMessage('Party size 1–6'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ success: false, message: errors.array()[0].msg });

  const { tableId, date, timeSlot, partySize, notes } = req.body;
  try {
    // Validate table exists
    const table = await Table.findById(tableId);
    if (!table || !table.isActive) return res.status(404).json({ success: false, message: 'Table not found' });
    if (table.capacity < partySize) return res.status(400).json({ success: false, message: 'Table too small for party' });

    // Server-side conflict check
    const selectedTs = toTimestamp(date, timeSlot);
    const existingForTable = await Reservation.find({ tableId, date, status: 'confirmed' });
    const conflict = existingForTable.some(r => Math.abs(toTimestamp(r.date, r.timeSlot) - selectedTs) < SLOT_DURATION_MS);
    if (conflict) return res.status(409).json({ success: false, message: 'Time slot is no longer available for this table' });

    // Generate unique booking ID (retry on collision)
    let bookingId, attempts = 0;
    do {
      bookingId = generateBookingId();
      attempts++;
    } while ((await Reservation.exists({ bookingId })) && attempts < 10);

    const reservation = await Reservation.create({ bookingId, userId: req.user._id, tableId, date, timeSlot, partySize, notes });
    const populated = await reservation.populate('tableId', 'name capacity');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/reservations/:id/cancel
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) return res.status(404).json({ success: false, message: 'Reservation not found' });

    // Only owner or admin can cancel
    if (reservation.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorised to cancel this reservation' });
    }

    if (reservation.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Reservation is already cancelled' });
    }

    // Prevent cancelling past reservations (unless admin)
    if (req.user.role !== 'admin') {
      const resTs = toTimestamp(reservation.date, reservation.timeSlot);
      if (resTs < Date.now()) return res.status(400).json({ success: false, message: 'Cannot cancel a past reservation' });
    }

    reservation.status = 'cancelled';
    await reservation.save();
    res.json({ success: true, message: 'Reservation cancelled', data: reservation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
