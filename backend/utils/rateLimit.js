// Small in-memory limiter: enough for one server process
module.exports = (max, windowMs) => {
    const hits = new Map();
    return (req, res, next) => {
        const now = Date.now();
        const recent = (hits.get(req.ip) || []).filter((t) => now - t < windowMs);
        if (recent.length >= max) return res.status(429).json({ message: "Too many requests. Please wait a minute." });
        recent.push(now);
        hits.set(req.ip, recent);
        next();
    };
};
