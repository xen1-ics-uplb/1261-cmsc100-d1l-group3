// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");

// HELPERS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

/**
 * buildCartResponse
 * Loads a customer's cart with product details and computes the totals the cart page shows.
 * @param {string} email - the customer's email
 * Reads/assumes: items whose product was deleted by the merchant are skipped.
 * Returns: { items: [{ product, quantity, lineTotal }], itemCount, totalQuantity, total }
 *          (an empty cart if the customer has none yet).
 */
async function buildCartResponse(email) {
  const cart = await Cart.findOne({ email }).populate("items.productId");
  const items = (cart ? cart.items : [])
    .filter((item) => item.productId) // skip products that no longer exist
    .map((item) => ({
      product: item.productId,
      quantity: item.quantity,
      lineTotal: item.quantity * item.productId.price,
    }));

  return {
    items,
    itemCount: items.length, // number of different products ("Your cart (3 items)")
    totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
    total: items.reduce((sum, item) => sum + item.lineTotal, 0),
  };
}

// CONTROLLER FUNCTIONS +++++++++++++++++++++++++++++++++++++++++++++++

/**
 * getCart
 * Shows the signed-in customer's cart (customer screen 4).
 * @param {Request} req - req.user is set by requireAuth
 * @param {Response} res
 * Returns: 200 { items, itemCount, totalQuantity, total }; 500 on a database error.
 */
async function getCart(req, res) {
  try {
    res.json(await buildCartResponse(req.user.email));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

// Stock - what's already in pending orders (stock only drops when the merchant confirms)
async function availableStock(product) {
  const [pending] = await Order.aggregate([
    { $match: { productId: product._id, orderStatus: 0 } },
    { $group: { _id: null, qty: { $sum: "$orderQuantity" } } },
  ]);
  return product.productQuantity - (pending ? pending.qty : 0);
}

/**
 * addToCart
 * Adds a product to the cart, or adds to its quantity if it's already there (customer screen 3.2).
 * @param {Request} req - body { productId, quantity? (default 1) }
 * @param {Response} res
 * Reads/assumes: the cart total for a product can't go over the product's stock.
 * Returns: 200 with the updated cart on success;
 *          400 { message } if the quantity is invalid or more than the stock;
 *          404 { message } if the product doesn't exist; 500 on a database error.
 */
async function addToCart(req, res) {
  try {
    const { productId } = req.body;
    const quantity = Number(req.body.quantity ?? 1);

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: "Quantity must be a whole number of at least 1." });
    }

    if (!mongoose.isValidObjectId(productId)) return res.status(404).json({ message: "Product not found." });
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found." });

    const cart = (await Cart.findOne({ email: req.user.email })) || new Cart({ email: req.user.email, items: [] });
    const existing = cart.items.find((item) => item.productId.equals(product._id));
    const newQuantity = (existing ? existing.quantity : 0) + quantity;

    const available = await availableStock(product);
    if (newQuantity > available) {
      return res.status(400).json({ message: `Only ${Math.max(available, 0)} ${product.unit} available.` });
    }

    if (existing) existing.quantity = newQuantity;
    else cart.items.push({ productId: product._id, quantity });
    await cart.save();

    res.json(await buildCartResponse(req.user.email));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * updateCartItem
 * Sets the quantity of one product in the cart (the − / + buttons on customer screen 4).
 * @param {Request} req - params { productId }; body { quantity }
 * @param {Response} res
 * Returns: 200 with the updated cart on success;
 *          400 { message } if the quantity is invalid or more than the stock;
 *          404 { message } if the product isn't in the cart; 500 on a database error.
 */
async function updateCartItem(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.productId)) return res.status(404).json({ message: "That product isn't in your cart." });
    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: "Quantity must be a whole number of at least 1." });
    }

    const cart = await Cart.findOne({ email: req.user.email });
    const item = cart && cart.items.find((entry) => entry.productId.equals(req.params.productId));
    if (!item) return res.status(404).json({ message: "That product isn't in your cart." });

    const product = await Product.findById(req.params.productId);
    const available = product ? await availableStock(product) : 0;
    if (product && quantity > available) {
      return res.status(400).json({ message: `Only ${Math.max(available, 0)} ${product.unit} available.` });
    }

    item.quantity = quantity;
    await cart.save();

    res.json(await buildCartResponse(req.user.email));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * removeCartItem
 * Removes one product from the cart (customer screens 4 -> 4.1).
 * @param {Request} req - params { productId }
 * @param {Response} res
 * Returns: 200 with the updated cart on success;
 *          404 { message } if the product isn't in the cart; 500 on a database error.
 */
async function removeCartItem(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.productId)) return res.status(404).json({ message: "That product isn't in your cart." });
    const cart = await Cart.findOne({ email: req.user.email });
    const index = cart ? cart.items.findIndex((entry) => entry.productId.equals(req.params.productId)) : -1;
    if (index === -1) return res.status(404).json({ message: "That product isn't in your cart." });

    cart.items.splice(index, 1);
    await cart.save();

    res.json(await buildCartResponse(req.user.email));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = { getCart, addToCart, updateCartItem, removeCartItem, buildCartResponse };