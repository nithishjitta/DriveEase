const crypto = require('crypto');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const User = require('../model/User');
const Car = require('../model/Car');
const upload = require('../middlewares/upload');
const publicUser = require('../utils/publicUser');
const { sendOtp } = require('../utils/sms');

async function getCurrentUser(req, res) {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ user: publicUser(user) });
}

async function updateUser(req, res) {
    try {
        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: "User not found" });
        // only these fields: otherwise anyone could send role=admin
        const body = req.body || {};
        const oldContact = user.contact;
        for (const key of ['firstname', 'lastname', 'contact']) {
            if (body[key]) user[key] = body[key];
        }
        if (user.contact !== oldContact) user.phoneVerified = false;
        if (body.email && body.email.toLowerCase() !== user.email) {
            if (user.googleId) return res.status(400).json({ message: "Email is managed by your Google account" });
            if (!/^\S+@\S+\.\S+$/.test(body.email)) return res.status(400).json({ message: "Invalid email" });
            if (await User.exists({ email: body.email.toLowerCase() })) return res.status(409).json({ message: "Email already in use" });
            user.email = body.email;
        }
        if (req.file) user.imageUrl = upload.url(req, req.file);
        await user.save();
        res.json({ user: publicUser(user) });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: "Error updating user" });
    }
}

const normalizePhone = (p) => String(p || "").replace(/[\s-]/g, "").replace(/^(\+91|0)(?=\d{10}$)/, "");

async function requestOtp(req, res) {
    const phone = normalizePhone(req.body?.phone);
    if (!/^[6-9]\d{9}$/.test(phone)) return res.status(400).json({ message: "Enter a valid 10-digit mobile number" });
    const user = await User.findById(req.userId);
    if (user.phoneOtp?.sentAt && Date.now() - user.phoneOtp.sentAt < 60000) {
        return res.status(429).json({ message: "Wait a minute before asking for another code" });
    }
    const code = String(crypto.randomInt(100000, 1000000));
    try {
        const channel = await sendOtp(phone, code);
        user.phoneOtp = { hash: await bcrypt.hash(code, 8), phone, expiresAt: new Date(Date.now() + 5 * 60000), sentAt: new Date(), attempts: 0 };
        await user.save();
        res.json({ message: channel === "sms" ? "Code sent by SMS" : "Development mode: the code is printed in the backend terminal" });
    } catch (err) {
        console.log(err.message);
        res.status(502).json({ message: "Could not send the code" });
    }
}

async function verifyOtp(req, res) {
    // count the attempt first, atomically, so parallel guesses cannot skip the limit
    const user = await User.findOneAndUpdate(
        { _id: req.userId, "phoneOtp.attempts": { $lt: 5 }, "phoneOtp.expiresAt": { $gt: new Date() } },
        { $inc: { "phoneOtp.attempts": 1 } },
        { returnDocument: 'after' },
    );
    if (!user) return res.status(400).json({ message: "Code expired or too many attempts. Request a new one." });
    if (!(await bcrypt.compare(String(req.body?.code || ""), user.phoneOtp.hash))) {
        return res.status(400).json({ message: "Wrong code" });
    }
    user.contact = user.phoneOtp.phone;
    user.phoneVerified = true;
    user.phoneOtp = undefined;
    await user.save();
    res.json({ user: publicUser(user) });
}

async function getWishlist(req, res) {
    const user = await User.findById(req.userId).populate({ path: 'wishlist', match: { status: 'approved', listed: true } });
    res.json(user.wishlist);
}

async function setWishlist(req, res) {
    const { carId } = req.params;
    if (!mongoose.isValidObjectId(carId) || !(await Car.exists({ _id: carId }))) return res.status(404).json({ message: "Car not found" });
    const op = req.method === 'DELETE' ? '$pull' : '$addToSet';
    const user = await User.findByIdAndUpdate(req.userId, { [op]: { wishlist: carId } }, { returnDocument: 'after' });
    res.json({ user: publicUser(user) });
}

module.exports = { getCurrentUser, updateUser, requestOtp, verifyOtp, getWishlist, setWishlist };
