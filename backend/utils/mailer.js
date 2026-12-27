const nodemailer = require("nodemailer");

const transport = process.env.SMTP_USER && process.env.SMTP_PASS
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: Number(process.env.SMTP_PORT || 465),
        secure: Number(process.env.SMTP_PORT || 465) === 465,
        // Google shows app passwords with spaces; remove them
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS.replace(/\s/g, "") },
        connectionTimeout: 10000,
        socketTimeout: 10000,
    })
    : null;

const escape = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const date = (d) => new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

// Never throws: a failed email must not undo a successful booking
async function sendBookingEmail(user, booking, kind = "confirmed") {
    const rows = [
        ["Booking ID", booking.bookingId],
        ["Car", booking.carName],
        ["City", booking.city],
        ["Pickup", date(booking.pickupDate)],
        ["Return", date(booking.returnDate)],
        ["Days", booking.days],
        ["Total (pay at pickup)", `Rs. ${booking.totalAmount.toLocaleString("en-IN")}`],
    ];
    const subject = `DriveEase booking ${kind}: ${booking.bookingId}`;
    const text = `Hi ${user.firstname},\n\nYour booking is ${kind}.\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n`;
    const html = `<p>Hi ${escape(user.firstname)},</p><p>Your booking is <b>${kind}</b>.</p><table cellpadding="6">${rows
        .map(([k, v]) => `<tr><td>${k}</td><td><b>${escape(v)}</b></td></tr>`).join("")}</table>`;
    try {
        if (!transport) {
            console.log(`[email not configured] To: ${user.email}\n${subject}\n${text}`);
            return "not_configured";
        }
        await transport.sendMail({ from: `DriveEase <${process.env.SMTP_USER}>`, to: user.email, subject, text, html });
        console.log(`Email sent to ${user.email}`);
        return "sent";
    } catch (err) {
        console.log("Email failed:", err.message);
        return "failed";
    }
}

module.exports = { sendBookingEmail, transport };