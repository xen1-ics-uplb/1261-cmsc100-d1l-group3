// IMPORTS +++++++++++++++++++++++++++++++++++
const jwt = require("jsonwebtoken");

// FUNCTIONS +++++++++++++++++++++++++++++++++

/**
 * requireAuth: blocks the request unless a valid sign-in cookie is present.
 * Sets req.user = { id, email, userType } for the controllers that follow.
 * Returns: 401 if there is no cookie or it is invalid/expired.
 */
function requireAuth(req, res, next) {
    const token = req.cookies.token;
    if (!token) {
        return res.status(401).json({ message: "Please sign in." });
    }
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch {
        res.status(401).json({ message: "Session expired. Please sign in again." });
    }
}

/**
 * requireMerchant: use after requireAuth; only merchants may continue.
 * Returns: 403 if the signed-in user is not a merchant.
 */
function requireMerchant(req, res, next) {
    if (req.user.userType !== "merchant") {
        return res.status(403).json({ message: "Merchants only." });
    }
    next();
}

// EXPORTS ++++++++++++++++++++++++++++++++++++++
module.exports = { requireAuth, requireMerchant };