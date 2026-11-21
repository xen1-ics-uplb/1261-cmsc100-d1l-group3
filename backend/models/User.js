// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const mongoose = require("mongoose");

// MODEL ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

/**
 * User model
 * A registered user. The email serves as the username.
 * Fields: firstName, middleName (optional), lastName, userType ("customer" or "merchant"),
 *         email (unique), password (stored as a hash once sign up is built).
 * Returns: the User model.
 */
const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  middleName: { type: String },
  lastName: { type: String, required: true },
  userType: { type: String, enum: ["customer", "merchant"], default: "customer" },
  email: { type: String, required: true, unique: true , lowercase: true, trim: true },
  password: { type: String, required: true },
});

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = mongoose.model("User", userSchema);