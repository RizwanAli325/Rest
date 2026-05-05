const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true, maxlength: 20 },
  capacity: { type: Number, required: true, min: 1, max: 20 },
  description: { type: String, trim: true, maxlength: 200 },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Table', tableSchema);
