// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const mongoose = require("mongoose");

// MODEL ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

/**
 * Product model
 * One item in the DA's catalog. MongoDB's automatic _id serves as the product ID.
 * Fields: productName, productDescription, productType (1 Crop, 2 Poultry),
 *         productQuantity, price (per unit), unit ("kg", "tray", ... shown in the
 *         Unit column and the add/edit product form).
 * Returns: the Product model.
 */
const productSchema = new mongoose.Schema({
  productName: { type: String, required: true },
  productDescription: { type: String },
  productType: { type: Number, enum: [1, 2], required: true },
  productQuantity: { type: Number, required: true, min: 0 },
  price: { type: Number, required: true, min: [0.01, "Price must be more than ₱0."] },
  unit: { type: String, required: true },
});

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = mongoose.model("Product", productSchema);