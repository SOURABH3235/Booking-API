const mongoose = require('mongoose');
const Slot = require('../models/Slot');
const Booking = require('../models/Booking');

async function bookSlot(req, res) {
  const session = await mongoose.startSession();
  try {
    let created;
    await session.withTransaction(async () => {
      const slot = await Slot.findOneAndUpdate(
        { _id: req.params.slotId, isBooked: false, startTime: { $gt: new Date() } },
        { $set: { isBooked: true } },
        { new: true, session }
      );
      if (!slot) {
        const error = new Error('Slot is unavailable or already booked');
        error.statusCode = 409;
        throw error;
      }
      const [booking] = await Booking.create([{
        slot: slot._id, user: req.user._id, provider: slot.provider, status: 'booked'
      }], { session });
      created = booking;
    });
    const booking = await Booking.findById(created._id)
      .populate('slot').populate('provider', 'name email');
    res.status(201).json({ message: 'Appointment booked', booking });
  } finally {
    await session.endSession();
  }
}

async function cancelBooking(req, res) {
  const booking = await Booking.findOne({
    _id: req.params.bookingId, user: req.user._id, status: 'booked'
  });
  if (!booking) return res.status(404).json({ message: 'Active booking not found' });

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      booking.status = 'cancelled';
      await booking.save({ session });
      await Slot.updateOne({ _id: booking.slot }, { $set: { isBooked: false } }, { session });
    });
    res.json({ message: 'Booking cancelled', booking });
  } finally {
    await session.endSession();
  }
}

async function myBookings(req, res) {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('slot').populate('provider', 'name email').sort({ createdAt: -1 });
  res.json({ count: bookings.length, bookings });
}

module.exports = { bookSlot, cancelBooking, myBookings };
