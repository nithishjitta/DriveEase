const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    type: { type: String, required: true },
    pricePerDay: { type: Number, required: true, min: 100 },
    seats: { type: Number, required: true, min: 2, max: 12 },
    fuelType: { type: String, required: true },
    rating: Number,
    images: [String],
    // empty for the starter fleet loaded from data.json
    hostId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    listed: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Car', carSchema);
