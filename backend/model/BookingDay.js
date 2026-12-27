const mongoose = require('mongoose');

// One document per car per booked day. The unique index is what makes
// double booking impossible, even when two requests arrive together.
const bookingDaySchema = new mongoose.Schema({
    carId: { type: mongoose.Schema.Types.ObjectId, ref: 'Car', required: true },
    day: { type: String, required: true }, // YYYY-MM-DD
    bookingId: { type: String, required: true, index: true },
});

bookingDaySchema.index({ carId: 1, day: 1 }, { unique: true });

module.exports = mongoose.model('BookingDay', bookingDaySchema);
