// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// MIDDLEWARE +++++++++++++++++++++++++++++++++++++++++++++++++++++++++

/**
 * requireAuth
 * Lets the request through only if it has a valid login token.
 * @param {Request} req - expects the header "Authorization: Bearer <token>"
 * @param {Response} res
 * @param {Function} next
 * Reads/assumes: JWT_SECRET is set in .env; the token holds the user's id and userType.
 * Returns: calls next() with req.user set to the logged-in user (without password) on success;
 *          401 { message } if the token is missing, invalid, expired, or the user no longer exists;
 *          500 { message } on a database error.
 */
async function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Please sign in to continue." });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Your session has expired. Please sign in again." });
  }

  try {
    const user = await User.findById(payload.id).select("-password");
    if (!user) return res.status(401).json({ message: "Account not found. Please sign in again." });
    req.user = user;
    next();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * requireCustomer
 * Lets the request through only for customers. Use after requireAuth.
 * @param {Request} req - req.user is set by requireAuth
 * @param {Response} res
 * @param {Function} next
 * Returns: calls next() if req.user is a customer; 403 { message } otherwise.
 */
function requireCustomer(req, res, next) {
  if (req.user.userType !== "customer") {
    return res.status(403).json({ message: "Only customers can do this." });
  }
  next();
}

/**
 * requireMerchant
 * Lets the request through only for the merchant. Use after requireAuth.
 * @param {Request} req - req.user is set by requireAuth
 * @param {Response} res
 * @param {Function} next
 * Returns: calls next() if req.user is a merchant; 403 { message } otherwise.
 */
function requireMerchant(req, res, next) {
  if (req.user.userType !== "merchant") {
    return res.status(403).json({ message: "Merchants only." });
  }
  next();
}

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = { requireAuth, requireCustomer, requireMerchant };