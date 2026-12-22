const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  provider: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  isBooked: { type: Boolean, default: false }
}, { timestamps: true });

slotSchema.index({ provider: 1, startTime: 1 });
module.exports = mongoose.model('Slot', slotSchema);
