// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const mongoose = require("mongoose");

// MODEL ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

/**
 * Order model (order transaction)
 * One product a customer ordered. MongoDB's automatic _id serves as the transaction ID.
 * Fields: productId (reference to a Product), orderQuantity,
 *         orderStatus (0 Pending, 1 Completed, 2 Canceled), email (the customer's),
 *         dateOrdered, time,
 *         priceAtOrder (added: the unit price when ordered, so My orders and sales
 *         reports stay correct even if the DA changes the price later).
 * Returns: the Order model.
 */
const orderSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  orderQuantity: { type: Number, required: true, min: 1 },
  orderStatus: { type: Number, enum: [0, 1, 2], default: 0 },
  email: { type: String, required: true },
  dateOrdered: { type: Date, default: Date.now },
  time: { type: String },
  priceAtOrder: { type: Number, required: true },
});

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = mongoose.model("Order", orderSchema);