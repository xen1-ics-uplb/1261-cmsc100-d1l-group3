// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// CONSTANTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const SALT_ROUNDS = 10;
const MIN_PASSWORD_LENGTH = 8;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// HELPERS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

/**
 * createToken
 * Makes the login token the frontend sends back on every request.
 * @param {Object} user - a User document
 * Reads/assumes: JWT_SECRET is set in .env.
 * Returns: a signed JWT string holding the user's id and userType, valid for 1 day.
 */
function createToken(user) {
  return jwt.sign({ id: user._id, userType: user.userType }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });
}

/**
 * publicUser
 * Copies only the safe fields of a user, so the password hash never leaves the server.
 * @param {Object} user - a User document
 * Returns: { _id, firstName, middleName, lastName, userType, email }
 */
function publicUser(user) {
  const { _id, firstName, middleName, lastName, userType, email } = user;
  return { _id, firstName, middleName, lastName, userType, email };
}

// CONTROLLER FUNCTIONS +++++++++++++++++++++++++++++++++++++++++++++++

/**
 * register
 * Creates a customer account (customer screen 1.1). No email verification, per the specs.
 * @param {Request} req - body { firstName, middleName?, lastName, email, password }
 * @param {Response} res
 * Reads/assumes: any userType sent by the client is ignored; new accounts are always customers.
 * Returns: 201 { token, user } on success;
 *          400 { message } if a required field is missing, the email is invalid,
 *              or the password is shorter than 8 characters;
 *          409 { message } if the email is already registered; 500 on a database error.
 */
async function register(req, res) {
  try {
    const { firstName, middleName, lastName, password } = req.body;
    const email = String(req.body.email || "").trim().toLowerCase();

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ message: "First name, last name, email and password are required." });
    }
    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ message: "Enter an email like name@example.com." });
    }
    if (String(password).length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({ message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` });
    }
    if (await User.findOne({ email })) {
      return res.status(409).json({ message: "That email is already registered." });
    }

    const hashedPassword = await bcrypt.hash(String(password), SALT_ROUNDS);
    const user = await User.create({
      firstName,
      middleName,
      lastName,
      email,
      password: hashedPassword,
      userType: "customer",
    });

    res.status(201).json({ token: createToken(user), user: publicUser(user) });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: "Email already registered. "});
    }
    res.status(500).json({ message: err.message });
  }
}

/**
 * login
 * Signs in a customer or the DA merchant (customer screen 2, merchant screen 1.1).
 * @param {Request} req - body { email, password }
 * @param {Response} res
 * Reads/assumes: passwords are stored as bcrypt hashes.
 * Returns: 200 { token, user } on success (the frontend uses user.userType to pick the
 *              customer or merchant pages);
 *          400 { message } if email or password is missing;
 *          401 { message } if the email isn't registered or the password is wrong
 *              (same message for both, so nobody can tell which emails exist);
 *          500 on a database error.
 */
async function login(req, res) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const { password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Enter your email and password." });
    }

    const user = await User.findOne({ email });
    const passwordMatches = user && (await bcrypt.compare(String(password), user.password));
    if (!passwordMatches) {
      return res.status(401).json({ message: "Incorrect email or password." });
    }

    res.json({ token: createToken(user), user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * me
 * Returns the signed-in user, so the frontend can stay signed in after a page refresh.
 * @param {Request} req - req.user is set by requireAuth
 * @param {Response} res
 * Returns: 200 with the user (no password).
 */
function me(req, res) {
  res.json(req.user);
}

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = { register, login, me };