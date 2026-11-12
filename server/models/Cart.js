// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const mongoose = require("mongoose");

// MODEL ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

/**
 * Cart model (for the bonus: saving the shopping cart in the database)
 * One cart per customer, so their cart is still there after they log out and back in.
 * Fields: email (the customer's), items (a list of { productId, quantity }).
 * Returns: the Cart model.
 */
const cartSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  items: [
    {
      productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
      quantity: { type: Number, required: true, min: 1 },
    },
  ],
});

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = mongoose.model("Cart", cartSchema);