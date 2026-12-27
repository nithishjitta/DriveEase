require("dotenv").config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const router = require('./routes/route');
const connectDB = require('./connection/connect.js');
const seedCars = require('./utils/seed');
const User = require('./model/User');
const Booking = require('./model/myBooking');
const BookingSlot = require('./model/BookingSlot');
const migrateBookings = require('./utils/migrate');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "50kb" }));
app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/', router);
app.use((err, req, res, next) => {
    console.log(err.message);
    const status = err.name === 'MulterError' ? 400 : err.status || 500;
    res.status(status).json({ message: status < 500 ? err.message : "Something went wrong" });
});

const port = process.env.PORT || 3000;

async function start() {
    if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is missing. Copy .env.example to .env");
    await connectDB();
    // the unique indexes must exist before the first booking
    await Promise.all([User.init(), Booking.init(), BookingSlot.init()]);
    await seedCars();
    await migrateBookings();
    app.listen(port, () => console.log(`Server is running on port ${port}`));
}

start().catch((err) => {
    console.error("Startup failed:", err.message);
    process.exit(1);
});