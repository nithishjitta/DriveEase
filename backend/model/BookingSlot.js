const mongoose = require('mongoose');

// One document per car per booked hour. The unique index is what makes
// double booking impossible, even when two requests arrive together.
const bookingSlotSchema = new mongoose.Schema({
    carId: { type: mongoose.Schema.Types.ObjectId, ref: 'Car', required: true },
    slot: { type: String, required: true }, // YYYY-MM-DDTHH, Indian time
    bookingId: { type: String, required: true, index: true },
});

bookingSlotSchema.index({ carId: 1, slot: 1 }, { unique: true });

module.exports = mongoose.model('BookingSlot', bookingSlotSchema);