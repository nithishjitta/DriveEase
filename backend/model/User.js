const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    firstname : { type: String, required: true, trim: true },
    lastname : { type: String, trim: true },
    email : { type: String, unique: true, required: true, lowercase: true, trim: true },
    // not set for accounts created with Google
    password : { type: String },
    googleId : { type: String },
    imageUrl : { type: String },
    contact : { type: String },
    phoneVerified : { type: Boolean, default: false },
    phoneOtp : {
        hash: String,
        phone: String,
        expiresAt: Date,
        sentAt: Date,
        attempts: Number,
    },
    role : { type: String, enum: ['user', 'admin'], default: 'user' },
    wishlist : [{ type: mongoose.Schema.Types.ObjectId, ref: 'Car' }],
}, {timestamps : true});

module.exports = mongoose.model('User', userSchema);
