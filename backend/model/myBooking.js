const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    carId: { type: mongoose.Schema.Types.ObjectId, ref: "Car", required: true },
    carName: String,
    carType: String,
    carImage: String,
    city: String,
    status: { type: String, enum: ["Confirmed", "Cancelled"], default: "Confirmed" },
    pickupDate: Date,
    returnDate: Date,
    timed: Boolean,
    days: Number,
    pricePerDay: Number,
    totalAmount: Number,
    bookingId: { type: String, unique: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Booking", bookingSchema);