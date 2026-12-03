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
    const totalMerchants = users.filter((user) => user.userType === "merchant").length;
    res.json({ totalCustomers, totalMerchants, users });
  } catch (err) { 
    res.status(500).json({ message: err.message });
  }
}

/**
 * promoteUser
 * Changes a customer into a merchant (merchant Users page).
 * @param {Request} req - params { id }
 * @param {Response} res
 * Returns: 200 with the updated user (no password) on success;
 *          404 { message } if no customer has that id (or they're already a merchant);
 *          400 { message } if the id is invalid.
 */
async function promoteUser(req, res) {
  try {
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, userType: "customer" },
      { userType: "merchant" },
      { returnDocument: "after", runValidators: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "Customer not found." });
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}


// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = { getUsers, promoteUser };