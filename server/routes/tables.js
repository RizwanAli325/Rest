const express = require('express');
const router = express.Router();
const { body, query, validationResult } = require('express-validator');
const Table = require('../models/Table');
const Reservation = require('../models/Reservation');
const { protect, admin } = require('../middleware/auth');

const SLOT_DURATION_MS = 90 * 60 * 1000;

function toTimestamp(date, time) {
  return new Date(`${date}T${time}:00`).getTime();
}

// GET /api/tables
router.get('/', async (req, res) => {
  try {
    const tables = await Table.find({ isActive: true }).sort('name');
    res.json({ success: true, data: tables });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/tables/available?date=&time=&partySize=
router.get('/available', [
  query('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be YYYY-MM-DD'),
  query('time').matches(/^\d{2}:\d{2}$/).withMessage('Time must be HH:MM'),
  query('partySize').isInt({ min: 1, max: 6 }).withMessage('Party size 1–6'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ success: false, message: errors.array()[0].msg });

  try {
    const { date, time, partySize } = req.query;
    const selectedTs = toTimestamp(date, time);

    const tables = await Table.find({ isActive: true }).sort('name');
    const reservations = await Reservation.find({ date, status: 'confirmed' });

    const bookedTableIds = new Set();
    reservations.forEach(r => {
      const rTs = toTimestamp(r.date, r.timeSlot);
      if (Math.abs(rTs - selectedTs) < SLOT_DURATION_MS) {
        bookedTableIds.add(r.tableId.toString());
      }
    });

    const result = tables.map(t => ({
      ...t.toObject(),
      status: bookedTableIds.has(t._id.toString())
        ? 'booked'
        : t.capacity < parseInt(partySize)
          ? 'too_small'
          : 'available'
    }));

    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/tables  (admin only)
router.post('/', protect, admin, [
  body('name').trim().notEmpty().withMessage('Table name required'),
  body('capacity').isInt({ min: 1, max: 20 }).withMessage('Capacity 1–20'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(422).json({ success: false, message: errors.array()[0].msg });
  try {
    const table = await Table.create(req.body);
    res.status(201).json({ success: true, data: table });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ success: false, message: 'Table name already exists' });
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/tables/:id  (admin only)
router.put('/:id', protect, admin, async (req, res) => {
  try {
    const table = await Table.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!table) return res.status(404).json({ success: false, message: 'Table not found' });
    res.json({ success: true, data: table });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/tables/:id  (admin only – soft delete)
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const activeBookings = await Reservation.countDocuments({ tableId: req.params.id, status: 'confirmed' });
    if (activeBookings > 0) return res.status(400).json({ success: false, message: 'Cannot delete table with active bookings' });

    const table = await Table.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!table) return res.status(404).json({ success: false, message: 'Table not found' });
    res.json({ success: true, message: 'Table deactivated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
