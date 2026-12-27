const express = require('express');
const router = express.Router();
const cars = require('../controllers/Cars');
const bookings = require('../controllers/Bookings');
const users = require('../controllers/Users');
const manage = require('../controllers/Manage');
const { chat } = require('../controllers/Chat');
const { signup, signin, googleSignin, logout } = require('../controllers/Authentication');
const auth = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const rateLimit = require('../utils/rateLimit');

const authLimit = rateLimit(20, 60000);

router.get('/config', (req, res) => res.json({ googleClientId: process.env.GOOGLE_CLIENT_ID || "" }));
router.post('/signup', authLimit, upload.single("image"), signup);
router.post('/signin', authLimit, signin);
router.post('/auth/google', authLimit, googleSignin);
router.post('/logout', logout);

router.get('/me', auth, users.getCurrentUser);
router.patch('/me', auth, upload.single("image"), users.updateUser);
router.post('/phone/request-otp', auth, authLimit, users.requestOtp);
router.post('/phone/verify-otp', auth, authLimit, users.verifyOtp);
router.get('/wishlist', auth, users.getWishlist);
router.route('/wishlist/:carId').put(auth, users.setWishlist).delete(auth, users.setWishlist);

router.get('/cars', cars.getCars);
router.get('/cars/:id', cars.getCar);

router.get('/bookings', auth, bookings.myBookings);
router.post('/bookings', auth, bookings.createBooking);
router.post('/bookings/:bookingId/cancel', auth, bookings.cancelBooking);

router.get('/host/cars', auth, manage.myCars);
router.post('/host/cars', auth, upload.array("images", 4), cars.createListing);
router.patch('/host/cars/:id', auth, manage.toggleListing);

router.get('/admin/cars', auth, auth.admin, manage.allCars);
router.patch('/admin/cars/:id', auth, auth.admin, manage.reviewCar);
router.delete('/admin/cars/:id', auth, auth.admin, manage.deleteCar);

router.post('/chat', rateLimit(15, 60000), chat);

module.exports = router;
