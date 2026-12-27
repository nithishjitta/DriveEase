const Booking = require('../model/myBooking');
const BookingSlot = require('../model/BookingSlot');
const { slotsBetween } = require('./dates');

// Bookings made before times existed: treat them as midnight to midnight
module.exports = async function migrateBookings() {
    const old = await Booking.find({ status: 'Confirmed', timed: { $ne: true } });
    for (const b of old) {
        const midnight = (d) => new Date(`${d.toISOString().slice(0, 10)}T00:00:00+05:30`);
        const from = midnight(b.pickupDate);
        let to = midnight(b.returnDate);
        if (to <= from) to = new Date(from.getTime() + 86400000);
        await BookingSlot.deleteMany({ bookingId: b.bookingId });
        await BookingSlot.insertMany(slotsBetween(from, to).map((slot) => ({ carId: b.carId, slot, bookingId: b.bookingId })));
        Object.assign(b, { pickupDate: from, returnDate: to, timed: true });
        await b.save();
    }
    if (old.length) console.log(`Updated ${old.length} earlier bookings`);
};