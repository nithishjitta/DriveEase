const crypto = require('crypto');
const mongoose = require('mongoose');
const Car = require('../model/Car');
const User = require('../model/User');
const Booking = require('../model/myBooking');
const BookingSlot = require('../model/BookingSlot');
const { rentalPeriod } = require('../utils/dates');
const { sendBookingEmail } = require('../utils/mailer');

async function createBooking(req, res) {
    const { carId, pickupDate, returnDate } = req.body || {};
    const { from, to, days, slots, error } = rentalPeriod(pickupDate, returnDate);
    if (error) return res.status(400).json({ message: error });

    const car = mongoose.isValidObjectId(carId) && (await Car.findOne({ _id: carId, status: 'approved', listed: true }));
    if (!car) return res.status(404).json({ message: "Car is not available" });
    if (String(car.hostId) === req.userId) return res.status(400).json({ message: "You cannot book your own car" });

    const bookingId = `DRV-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    try {
        // Step 1: claim every hour. An hour already taken breaks the unique index.
        await BookingSlot.insertMany(slots.map((slot) => ({ carId: car._id, slot, bookingId })));
        // Step 2: save the booking. The price always comes from the database.
        const booking = await Booking.create({
            userId: req.userId, carId: car._id, carName: car.name, carType: car.type, carImage: car.images[0],
            city: car.city, pickupDate: from, returnDate: to, timed: true, days,
            pricePerDay: car.pricePerDay, totalAmount: car.pricePerDay * days, bookingId,
        });
        const user = await User.findById(req.userId);
        const emailStatus = await sendBookingEmail(user, booking);
        res.status(201).json({ ...booking.toObject(), emailStatus });
    } catch (err) {
        await BookingSlot.deleteMany({ bookingId }); // release any hours we did claim
        if (err.code === 11000) return res.status(409).json({ message: "This car is already booked for some of that time" });
        console.log(err);
        res.status(500).json({ message: "Booking failed" });
    }
}

async function myBookings(req, res) {
    const bookings = await Booking.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(bookings);
}

async function cancelBooking(req, res) {
    const booking = await Booking.findOneAndUpdate(
        { bookingId: req.params.bookingId, userId: req.userId, status: 'Confirmed', pickupDate: { $gt: new Date() } },
        { status: 'Cancelled' },
        { returnDocument: 'after' },
    );
    if (!booking) return res.status(400).json({ message: "Only upcoming bookings can be cancelled" });
    await BookingSlot.deleteMany({ bookingId: booking.bookingId });
    sendBookingEmail(await User.findById(req.userId), booking, "cancelled");
    res.json(booking);
}

module.exports = { createBooking, myBookings, cancelBooking };