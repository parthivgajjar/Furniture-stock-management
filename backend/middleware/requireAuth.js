const jwt = require("jsonwebtoken");

function requireAuth(req, res, next) {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
        return res.status(503).json({
            message: "Authentication is not configured. Set JWT_SECRET to at least 32 characters."
        });
    }

    const authorization = req.get("authorization") || "";
    const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);

    if (!tokenMatch) {
        return res.status(401).json({ message: "Please log in to continue." });
    }

    try {
        const payload = jwt.verify(tokenMatch[1], secret);

        if (typeof payload === "string" || typeof payload.sub !== "string") {
            return res.status(401).json({ message: "Invalid login session." });
        }

        req.user = { id: payload.sub };
        next();
    } catch {
        return res.status(401).json({ message: "Your login session has expired. Please log in again." });
    }
}

module.exports = requireAuth;
