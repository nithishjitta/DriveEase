// Usage: node scripts/test-email.js   (sends a test mail to your own SMTP_USER)
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const { transport } = require('../utils/mailer');

(async () => {
    if (!transport) return console.log("SMTP_USER or SMTP_PASS is empty in backend/.env");
    try {
        await transport.sendMail({ from: process.env.SMTP_USER, to: process.env.SMTP_USER, subject: "DriveEase test", text: "Email works." });
        console.log(`Sent. Check the inbox and spam of ${process.env.SMTP_USER}`);
    } catch (err) {
        console.log("Failed:", err.message);
    }
})();