// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const User = require("../models/User");

// CONTROLLER FUNCTIONS +++++++++++++++++++++++++++++++++++++++++++++++

/**
 * getUsers
 * Lists registered users with totals, for the merchant's user list.
 * @param {Request} req
 * @param {Response} res
 * Reads/assumes: passwords are never sent to the frontend (excluded with select).
 * Returns: 200 { totalCustomers, totalMerchants, users } on success;
 *          500 { message } on a database error.
 */
async function getUsers(req, res) {
  try {
    const users = await User.find().select("-password").sort({ lastName: 1 });
    const totalCustomers = users.filter((user) => user.userType === "customer").length;
    const totalMerchants = users.filter((user) => user.userType === "admin").length;
    res.json({ totalCustomers, totalMerchants, users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = { getUsers };