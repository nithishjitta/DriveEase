const mongoose = require('mongoose');
const Car = require('../model/Car');
const User = require('../model/User');
const Booking = require('../model/myBooking');
const BookingSlot = require('../model/BookingSlot');
const upload = require('../middlewares/upload');
const { rentalPeriod } = require('../utils/dates');

const PUBLIC = { status: 'approved', listed: true };
const publicCar = (car) => ({
    id: String(car._id), name: car.name, city: car.city, type: car.type, pricePerDay: car.pricePerDay,
    seats: car.seats, fuelType: car.fuelType, rating: car.rating, images: car.images,
    hostId: car.hostId ? String(car.hostId) : null,
});

// current and future bookings, without saying who made them
async function upcoming(carIds) {
    const list = await Booking.find({ carId: { $in: carIds }, status: 'Confirmed', returnDate: { $gt: new Date() } }).sort({ pickupDate: 1 });
    return list.map((b) => ({ carId: String(b.carId), from: b.pickupDate, to: b.returnDate }));
}

// GET /cars?city=&type=&start=&end=   Booked cars stay in the list, marked as booked
async function getCars(req, res) {
    const { city, type, start, end } = req.query;
    const filter = { ...PUBLIC };
    if (typeof city === 'string' && city) filter.city = city;
    if (typeof type === 'string' && type) filter.type = type;
    let period;
    if (start && end) {
        period = rentalPeriod(start, end);
        if (period.error) return res.status(400).json({ message: period.error });
    }
    const cars = await Car.find(filter).sort({ _id: 1 });
    const bookings = await upcoming(cars.map((c) => c._id));
    const busy = period ? new Set((await BookingSlot.find({ slot: { $in: period.slots } }).select('carId')).map((s) => String(s.carId))) : null;
    res.json(cars.map((car) => {
        const id = String(car._id);
        const next = bookings.find((b) => b.carId === id) || null;
        // with a chosen period: is it taken then? without one: is it out right now?
        const booked = busy ? busy.has(id) : Boolean(next && next.from <= new Date());
        return { ...publicCar(car), booked, nextBooking: next };
    }));
}

async function getCar(req, res) {
    const { id } = req.params;
    const car = mongoose.isValidObjectId(id) && (await Car.findOne({ _id: id, ...PUBLIC }));
    if (!car) return res.status(404).json({ message: "Car not found" });
    res.json({ car: publicCar(car), bookings: await upcoming([car._id]) });
}

// Host: submit a car for review
async function createListing(req, res) {
    try {
        const user = await User.findById(req.userId);
        if (!user.phoneVerified) return res.status(403).json({ message: "Verify your phone number before listing a car" });
        if (!req.files?.length) return res.status(400).json({ message: "Add at least one photo" });
        const { name, city, type, pricePerDay, seats, fuelType } = req.body;
        const car = await Car.create({
            name, city, type, pricePerDay, seats, fuelType,
            images: req.files.map((f) => upload.url(req, f)),
            hostId: req.userId,
        });
        res.status(201).json(publicCar(car));
    } catch (err) {
        if (err.name === 'ValidationError') return res.status(400).json({ message: "Check the car details and price" });
        console.log(err);
        res.status(500).json({ message: "Could not save the listing" });
    }
}

module.exports = { getCars, getCar, createListing, publicCar };