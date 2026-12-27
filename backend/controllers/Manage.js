const mongoose = require('mongoose');
const Car = require('../model/Car');
const Booking = require('../model/myBooking');
const BookingSlot = require('../model/BookingSlot');
const { slotOf } = require('../utils/dates');

const findCar = async (filter) => mongoose.isValidObjectId(filter._id) && Car.findOne(filter);

// ---- Host ----
async function myCars(req, res) {
    const cars = await Car.find({ hostId: req.userId }).sort({ createdAt: -1 });
    const bookings = await Booking.find({ carId: { $in: cars.map((c) => c._id) }, status: 'Confirmed' });
    res.json(cars.map((car) => {
        const own = bookings.filter((b) => String(b.carId) === String(car._id));
        return {
            ...car.toObject(),
            bookings: own.length,
            earned: own.reduce((sum, b) => sum + b.totalAmount, 0),
            monthly: own.map((b) => ({ month: slotOf(b.pickupDate).slice(0, 7), amount: b.totalAmount })),
        };
    }));
}

async function toggleListing(req, res) {
    const car = await findCar({ _id: req.params.id, hostId: req.userId });
    if (!car) return res.status(404).json({ message: "Car not found" });
    car.listed = Boolean(req.body?.listed);
    await car.save();
    res.json(car);
}

// ---- Admin ----
async function allCars(req, res) {
    res.json(await Car.find().populate('hostId', 'firstname email contact').sort({ createdAt: -1 }));
}

async function reviewCar(req, res) {
    const car = await findCar({ _id: req.params.id });
    if (!car) return res.status(404).json({ message: "Car not found" });
    const { status, listed, pricePerDay } = req.body || {};
    if (status !== undefined) car.status = status;
    if (listed !== undefined) car.listed = Boolean(listed);
    if (pricePerDay !== undefined) car.pricePerDay = pricePerDay;
    try {
        await car.save();
    } catch (err) {
        return res.status(400).json({ message: "Invalid value" });
    }
    res.json(car);
}

async function deleteCar(req, res) {
    const car = await findCar({ _id: req.params.id });
    if (!car) return res.status(404).json({ message: "Car not found" });
    if (await BookingSlot.exists({ carId: car._id, slot: { $gte: slotOf(new Date()) } })) {
        return res.status(409).json({ message: "This car has upcoming bookings. Unlist it instead." });
    }
    await car.deleteOne();
    res.json({ message: "Deleted" });
}

module.exports = { myCars, toggleListing, allCars, reviewCar, deleteCar };