const Slot = require('../models/Slot');

async function createSlot(req, res) {
  const startTime = new Date(req.body.startTime);
  const endTime = new Date(req.body.endTime);
  if (startTime <= new Date()) return res.status(400).json({ message: 'Slot must be in the future' });

  const overlap = await Slot.findOne({
    provider: req.user._id,
    startTime: { $lt: endTime },
    endTime: { $gt: startTime }
  });
  if (overlap) return res.status(409).json({ message: 'Slot overlaps an existing slot' });

  const slot = await Slot.create({ provider: req.user._id, startTime, endTime });
  res.status(201).json({ message: 'Slot created', slot });
}

async function listAvailableSlots(req, res) {
  const filter = { isBooked: false, startTime: { $gt: new Date() } };
  if (req.query.provider) filter.provider = req.query.provider;
  const slots = await Slot.find(filter).populate('provider', 'name email').sort({ startTime: 1 });
  res.json({ count: slots.length, slots });
}

async function listMySlots(req, res) {
  const slots = await Slot.find({ provider: req.user._id }).sort({ startTime: 1 });
  res.json({ count: slots.length, slots });
}

module.exports = { createSlot, listAvailableSlots, listMySlots };
