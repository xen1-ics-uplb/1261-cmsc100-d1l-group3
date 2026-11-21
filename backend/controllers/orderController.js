// IMPORTS +++++++++++++++++++++++++++++++++++++++++++++
const Product = require("../models/Product");
const Order = require("../models/Order");

// CONTROLLER FUNCTIONS +++++++++++++++++++++++++++++++

/**
 * getAllOrders (merchant)
 * Lists every customer's orders, newest first.
 * @param {Request} req - query ?status=0|1|2 (optional)
 * @param {Response} res
 * Returns: 200 with the orders, each with its product's name and unit;
 *          400 { message } if status isn't 0, 1 or 2; 500 on a database error.
 */
async function getAllOrders(req, res) {
    try {
        const filter = {};
        if (req.query.status !== undefined) {
            const status = Number(req.query.status);
            if (![0, 1, 2].includes(status)) {
                return res.status(400).json({ message: "Status must be 0, 1 or 2." });
            }
            filter.orderStatus = status;
        }
        const orders = await Order.find(filter)
            .populate("productId", "productName unit")
            .sort({ dateOrdered: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

/**
 * updateOrderStatus (merchant)
 * Confirms (1) or cancels (2) a Pending order.
 * Reads/assumes: stock is NOT reserved at checkout (see customerOrderController),
 *                so confirming is what takes the stock, and canceling returns nothing.
 * @param {Request} req - params { id }; body { status: 1 | 2 }
 * @param {Response} res
 * Returns: 200 with the order on success;
 *          400 { message } if status is invalid, the order isn't Pending,
 *              or there isn't enough stock to confirm it;
 *          404 { message } if the order doesn't exist.
 */
async function updateOrderStatus(req, res) {
    try {
        const status = Number(req.body.status);
        if (![1, 2].includes(status)) {
            return res
                .status(400)
                .json({ message: "Status must be 1 (Completed) or 2 (Canceled)." });
        }

        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: "Order not found." });
        if (order.orderStatus !== 0) {
            return res.status(400).json({ message: "Only pending orders can be changed." });
        }

        // Cancel: nothing was reserved, so only the status changes
        if (status === 2) {
            const canceled = await Order.findOneAndUpdate(
                { _id: order._id, orderStatus: 0 },
                { orderStatus: 2 },
                { returnDocument: "after" }
            );
            if (!canceled) {
                return res.status(400).json({ message: "Only pending orders can be changed." });
            }
            return res.json(canceled);
        }

        // Confirm: take the stock first. The check and the decrement are one atomic step.
        const product = await Product.findOneAndUpdate(
            { _id: order.productId, productQuantity: { $gte: order.orderQuantity } },
            { $inc: { productQuantity: -order.orderQuantity } }
        );
        if (!product) {
            return res
                .status(400)
                .json({ message: "Not enough stock to confirm this order, or the product was deleted." });
        }

        const completed = await Order.findOneAndUpdate(
            { _id: order._id, orderStatus: 0 },
            { orderStatus: 1 },
            { returnDocument: "after" }
        );
        if (!completed) {
            // the order changed at the same moment, so put the stock back
            await Product.updateOne(
                { _id: order.productId },
                { $inc: { productQuantity: order.orderQuantity } }
            );
            return res.status(400).json({ message: "Only pending orders can be changed." });
        }
        res.json(completed);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
}

// EXPORTS ++++++++++++++++++++++++++++++++++++++++++
module.exports = { getAllOrders, updateOrderStatus };