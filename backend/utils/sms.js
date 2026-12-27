// With Twilio keys the code goes by SMS (trial accounts can only text numbers
// you have verified in Twilio). Without keys it is printed in this terminal.
async function sendOtp(phone, code) {
    const { TWILIO_SID, TWILIO_TOKEN, TWILIO_FROM } = process.env;
    if (!TWILIO_SID || !TWILIO_TOKEN || !TWILIO_FROM) {
        if (process.env.NODE_ENV === "production") throw new Error("SMS is not configured");
        console.log(`[SMS not configured] OTP for +91 ${phone}: ${code}`);
        return "console";
    }
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${TWILIO_SID}/Messages.json`, {
        method: "POST",
        headers: { Authorization: "Basic " + Buffer.from(`${TWILIO_SID}:${TWILIO_TOKEN}`).toString("base64") },
        body: new URLSearchParams({ From: TWILIO_FROM, To: `+91${phone}`, Body: `Your DriveEase code is ${code}` }),
    });
    if (!res.ok) throw new Error(`Twilio error ${res.status}: ${await res.text()}`);
    return "sms";
}

module.exports = { sendOtp };
