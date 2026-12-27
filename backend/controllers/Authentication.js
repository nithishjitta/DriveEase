const bcrypt = require("bcrypt");
const { OAuth2Client } = require("google-auth-library");
const User = require("../model/User");
const upload = require("../middlewares/upload");
const publicUser = require("../utils/publicUser");
const { startSession, cookieOptions } = require("../utils/session");

const DEFAULT_AVATAR = "";
const googleClient = new OAuth2Client();

async function signup(req, res) {
  try {
    const { firstname, lastname, email, contact, password } = req.body || {};
    if (!firstname || !/^\S+@\S+\.\S+$/.test(email || "") || (password || "").length < 6) {
      return res.status(400).json({ message: "Name, a valid email and a password of 6+ characters are required" });
    }
    if (await User.exists({ email: email.toLowerCase().trim() })) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }
    await User.create({
      firstname, lastname, email, contact,
      password: await bcrypt.hash(password, 10),
      imageUrl: req.file ? upload.url(req, req.file) : DEFAULT_AVATAR,
    });
    res.status(201).json({ message: "User created successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error creating user" });
  }
}

async function signin(req, res) {
  try {
    const { email, password } = req.body || {};
    const user = typeof email === "string" && (await User.findOne({ email: email.toLowerCase().trim() }));
    const isMatch = user?.password && (await bcrypt.compare(String(password), user.password));
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }
    startSession(res, user._id);
    res.json({ message: "User signed in successfully", user: publicUser(user) });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Error signing in" });
  }
}

// The browser gets an ID token from Google; we verify it was issued for our app
async function googleSignin(req, res) {
  try {
    if (!process.env.GOOGLE_CLIENT_ID) return res.status(501).json({ message: "Google sign-in is not configured" });
    const ticket = await googleClient.verifyIdToken({ idToken: req.body?.credential, audience: process.env.GOOGLE_CLIENT_ID });
    const g = ticket.getPayload();
    if (!g.email_verified) return res.status(400).json({ message: "Google email is not verified" });

    let user = await User.findOne({ email: g.email.toLowerCase() });
    if (!user) {
      user = await User.create({
        firstname: g.given_name || g.name || "Driver", lastname: g.family_name,
        email: g.email, googleId: g.sub, imageUrl: g.picture,
      });
    } else if (!user.googleId) {
      // Sign-up does not verify email ownership, so someone else may have set this
      // password. Google has now proved ownership: drop it.
      user.googleId = g.sub;
      user.password = undefined;
      await user.save();
    }
    startSession(res, user._id);
    res.json({ user: publicUser(user) });
  } catch (error) {
    console.log("Google sign-in failed:", error.message);
    res.status(401).json({ message: "Google sign-in failed" });
  }
}

function logout(req, res) {
  res.clearCookie("token", cookieOptions());
  res.json({ message: "Logged out successfully" });
}

module.exports = { signin, signup, googleSignin, logout };
