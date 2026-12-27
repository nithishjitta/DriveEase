const jwt = require("jsonwebtoken");
const User = require("../model/User");

function authMiddleware(req, res, next) {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({ message: "Please sign in" });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (err) {
    res.status(401).json({ message: "Please sign in again" });
  }
}

// use after authMiddleware; reads the role from the database, not the token
authMiddleware.admin = async (req, res, next) => {
  const user = await User.findById(req.userId).select("role");
  if (user?.role !== "admin") return res.status(403).json({ message: "Admins only" });
  next();
};

module.exports = authMiddleware;
