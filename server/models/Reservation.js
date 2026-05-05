const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  bookingId: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true },
  date: { type: String, required: true },       // YYYY-MM-DD
  timeSlot: { type: String, required: true },   // HH:MM
  partySize: { type: Number, required: true, min: 1, max: 6 },
  status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  notes: { type: String, trim: true, maxlength: 500 },
}, { timestamps: true });

// Index for fast conflict queries
reservationSchema.index({ tableId: 1, date: 1, status: 1 });
reservationSchema.index({ userId: 1 });

module.exports = mongoose.model('Reservation', reservationSchema);
