const jwt = require("jsonwebtoken");

const WEEK = 7 * 24 * 60 * 60 * 1000;
const cookieOptions = () => {
    const prod = process.env.NODE_ENV === 'production';
    // "none" is needed when the frontend and backend are on different domains
    return { httpOnly: true, secure: prod, sameSite: prod ? 'none' : 'lax' };
};

function startSession(res, userId) {
    const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.cookie("token", token, { ...cookieOptions(), maxAge: WEEK });
}

module.exports = { startSession, cookieOptions };
