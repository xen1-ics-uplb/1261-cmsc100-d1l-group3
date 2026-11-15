// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");

// CONTROLLER FUNCTIONS +++++++++++++++++++++++++++++++++

/** Pending orders become completed or cancelled
** extraFilter lets callers restrict it further (e.g. only this customer's orders).
** Canceling puts the quantity back in stock. Returns the updated order, or null if
** the order doesn't exist, isn't pending, or didn't match extraFilter.
**/

async function changeStatus(orderId, newStatus, extraFilter = {}) {
    const order = await Order.findOneAndUpdate(
        { _id: orderId, orderStatus: 0, ...extraFilter },
        { orderStatus: newStatus },
        { returnDocument: "after" }
    );
    if (order && newStatus === 2) {
        await Product.updateOne(
            { _id: order.productId },
            { $inc: { productQuantity: order.orderQuantity } }
        );
    }
    return order;
}

/**
 * checkout
 * Turns the customer's cart into Pending orders (one per cart item).
 * Prices come from the database, never from the request.
 * Returns: 201 with the new orders; 400 if the cart is empty;
 *          409 if any item lacks stock (nothing is ordered).
 */
async function checkout(req, res) {
    try {
        const cart = await Cart.findOne({ email: req.user.email });
        if (!cart || cart.items.length === 0)
            return res.status(400).json({ message: "Your cart is empty." });

        const reserved = [];
        const undo = () =>
            Promise.all(
                reserved.map((r) =>
                    Product.updateOne(
                        { _id: r.product._id },
                        { $inc: { productQuantity: r.quantity } }
                    )
                )
            );

        try {
            for (const item of cart.items) {
                // check and decrement in one atomic step
                const product = await Product.findOneAndUpdate(
                    { _id: item.productId, productQuantity: { $gte: item.quantity } },
                    { $inc: { productQuantity: -item.quantity } },
                    { returnDocument: "after" }
                );
                if (!product) {
                    await undo();
                    return res
                        .status(409)
                        .json({ message: "An item is out of stock or no longer available." });
                }
                reserved.push({ product, quantity: item.quantity });
            }

            const orders = await Order.insertMany(
                reserved.map(({ product, quantity }) => ({
                    productId: product._id,
                    orderQuantity: quantity,
                    email: req.user.email,
                    priceAtOrder: product.price,
                    time: new Date().toLocaleTimeString(),
                }))
            );
            await Cart.deleteOne({ _id: cart._id });
            res.status(201).json(orders);
        } catch (err) {
            await undo();
            throw err;
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

/**
 * getMyOrders
 * Lists the customer's own orders, newest first.
 * @param {Request} req - query ?status=0|1|2 (optional)
 */
async function getMyOrders(req, res) {
    try {
        const filter = { email: req.user.email };
        if (req.query.status !== undefined) filter.orderStatus = Number(req.query.status);
        const orders = await Order.find(filter).populate("productId").sort({ dateOrdered: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

/**
 * cancelOrder
 * A customer cancels their own Pending order; the stock goes back.
 * Returns: 200 with the order; 404 if not found, not theirs, or no longer pending.
 */
async function cancelOrder(req, res) {
    try {
        const order = await changeStatus(req.params.id, 2, { email: req.user.email });
        if (!order)
            return res.status(404).json({ message: "Order not found or no longer pending." });

// EXPORTS ++++++++++++++++++++++++++++++++++++++++++
module.exports = { checkout, getMyOrders, cancelOrder, getAllOrders, updateOrderStatus };