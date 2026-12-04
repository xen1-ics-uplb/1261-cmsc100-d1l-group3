// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const Cart = require("../models/Cart");
const Order = require("../models/Order");

// CONTROLLER FUNCTIONS +++++++++++++++++++++++++++++++++++++++++++++++

/**
 * checkout
 * Turns the signed-in customer's cart into orders, one per product (customer screens 4.1 → 5).
 * Cash on delivery is the only payment method, so there are no payment fields.
 * @param {Request} req - req.user is set by requireAuth
 * @param {Response} res
 * Reads/assumes: stock is NOT changed here; it only goes down when the merchant confirms.
 *                Each order saves the current price as priceAtOrder.
 * Returns: 201 { message, orders } on success, and the cart is emptied;
 *          400 { message } if the cart is empty or an item is more than the current stock;
 *          500 on a database error.
 */
async function checkout(req, res) {
  let taken = null;   // the cart as it was before checkout emptied it
  let placed = false; // true once the orders are saved
  try {
    taken = await Cart.findOneAndUpdate(
      { email: req.user.email, "items.0": { $exists: true } },
      { $set: { items: [] } }
    ).populate("items.productId"); // returns the cart BEFORE it was emptied
    
    const items = taken ? taken.items.filter(i => i.productId) : [];

    if (items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty." });
    }

    const pending = await Order.aggregate([
      { $match: { orderStatus: 0, productId: { $in: items.map(i => i.productId._id) } } },
      { $group: { _id: "$productId", qty: { $sum: "$orderQuantity" } } },
    ]);
    const pendingQty = Object.fromEntries(pending.map(p => [String(p._id), p.qty]));

    for (const item of items) {
      const available = item.productId.productQuantity - (pendingQty[String(item.productId._id)] || 0);
      if (item.quantity > available) {
        await Cart.updateOne(
          { email: req.user.email },
          { $set: { items: items.map((i) => ({ productId: i.productId._id, quantity: i.quantity })) } }
        );
        return res.status(400).json({ message: `Only ${Math.max(available, 0)} ${item.productId.unit} of ${item.productId.productName} available. Update your cart.` });
      }
    }

    const time = new Date().toLocaleTimeString("en-GB", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit" }); // "HH:MM"
    const orders = await Order.insertMany(
      items.map((item) => ({
        productId: item.productId._id,
        orderQuantity: item.quantity,
        orderStatus: 0, // Pending
        email: req.user.email,
        time,
        priceAtOrder: item.productId.price,
      }))
    );
    placed = true;

    res.status(201).json({ message: "Order placed. Pay cash on delivery once the DA confirms.", orders });
  } catch (err) {
    // The cart was emptied at the start; if the orders weren't saved, give the items back
    if (taken && !placed) {
      const items = taken.items
        .filter((i) => i.productId)
        .map((i) => ({ productId: i.productId._id, quantity: i.quantity }));
      await Cart.updateOne({ email: req.user.email }, { $set: { items } }).catch(() => {});
    }
    res.status(500).json({ message: err.message });
  }
}

/**
 * getMyOrders
 * Lists the signed-in customer's orders, newest first (customer screen 5).
 * @param {Request} req - req.user is set by requireAuth
 * @param {Response} res
 * Returns: 200 with the orders, each with its product's name and unit; 500 on a database error.
 */
async function getMyOrders(req, res) {
  try {
    const orders = await Order.find({ email: req.user.email })
      .populate("productId", "productName unit")
      .sort({ dateOrdered: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * cancelOrder
 * Cancels one of the customer's own orders, only while it's still Pending (customer screens 5.1 → 5.2).
 * @param {Request} req - params { id }; req.user is set by requireAuth
 * @param {Response} res
 * Reads/assumes: the update only matches a Pending order owned by this customer, so it can't
 *                cancel an order the merchant confirmed at the same moment.
 * Returns: 200 { message, order } on success;
 *          400 { message } if the order is no longer Pending, or the id is invalid;
 *          404 { message } if the order doesn't exist or isn't this customer's.
 */
async function cancelOrder(req, res) {
  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, email: req.user.email, orderStatus: 0 },
      { orderStatus: 2 }, // Canceled
      { returnDocument: "after" }
    );

    if (order) return res.json({ message: "Order canceled.", order });

    const exists = await Order.exists({ _id: req.params.id, email: req.user.email });
    if (!exists) return res.status(404).json({ message: "Order not found." });
    res.status(400).json({ message: "Only pending orders can be canceled." });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = { checkout, getMyOrders, cancelOrder };