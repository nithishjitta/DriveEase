// Usage: npm run make-admin -- you@example.com
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const User = require('../model/User');

(async () => {
    const email = (process.argv[2] || "").toLowerCase();
    await mongoose.connect(process.env.MONGODB_URI);
    const user = await User.findOneAndUpdate({ email }, { role: 'admin' });
    console.log(user ? `${email} is now an admin` : "No user with that email. Sign up first.");
    await mongoose.disconnect();
})();
