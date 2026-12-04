// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const Order = require("../models/Order");

// HELPERS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

/**
 * manilaDate
 * Turns "YYYY-MM-DD" into the exact moment that Philippine day starts or ends.
 * @param {string} dateText - e.g. "2026-11-15"
 * @param {boolean} endOfDay - false = 00:00:00.000, true = 23:59:59.999
 * Returns: a Date (Invalid Date if dateText isn't a real date).
 */
function manilaDate(dateText, endOfDay) {
  const time = endOfDay ? "23:59:59.999" : "00:00:00.000";
  return new Date(`${dateText}T${time}+08:00`);
}

// CONTROLLER FUNCTIONS +++++++++++++++++++++++++++++++++++++++++++++++

/**
 * salesReport
 * Everything the merchant Sales Report page shows, calculated here so the
 * frontend only has to display it. Only Completed orders count, and revenue uses
 * priceAtOrder so later price changes don't rewrite history.
 * @param {Request} req - query ?from=YYYY-MM-DD&to=YYYY-MM-DD (both optional, Manila days)
 * @param {Response} res
 * Returns: 200 {
 *            totalRevenue, totalQuantity, orderCount,
 *            byProduct: [{ productId, productName, unit, unitsSold, revenue }],
 *            details:   [{ _id, dateOrdered, productName, unit, email,
 *                          orderQuantity, priceAtOrder, total }]   (newest first)
 *          };
 *          400 { message } if a date is invalid or "from" is after "to"; 500 on a database error.
 */
async function salesReport(req, res) {
  try {
    const match = { orderStatus: 1 };
    const { from, to } = req.query;

    if (from || to) {
      match.dateOrdered = {};
      if (from) match.dateOrdered.$gte = manilaDate(from, false);
      if (to) match.dateOrdered.$lte = manilaDate(to, true);

      if (Object.values(match.dateOrdered).some((date) => isNaN(date))) {
        return res.status(400).json({ message: "Dates must look like 2026-11-15." });
      }
      if (from && to && match.dateOrdered.$gte > match.dateOrdered.$lte) {
        return res.status(400).json({ message: "The start date must be on or before the end date." });
      }
    }

    const [byProduct, orders] = await Promise.all([
      // Totals per product
      Order.aggregate([
        { $match: match },
        {
          $group: {
            _id: "$productId",
            unitsSold: { $sum: "$orderQuantity" },
            revenue: { $sum: { $multiply: ["$orderQuantity", "$priceAtOrder"] } },
          },
        },
        { $lookup: { from: "products", localField: "_id", foreignField: "_id", as: "product" } },
        { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } }, // keeps sales of deleted products
        {
          $project: {
            _id: 0,
            productId: "$_id",
            productName: "$product.productName",
            unit: "$product.unit",
            unitsSold: 1,
            revenue: 1,
          },
        },
        { $sort: { revenue: -1 } },
      ]),

      // One row per completed order, for the details table
      Order.find(match)
        .populate("productId", "productName unit")
        .sort({ dateOrdered: -1 }),
    ]);

    const details = orders.map((order) => ({
      _id: order._id,
      dateOrdered: order.dateOrdered,
      productName: order.productId ? order.productId.productName : null, // null = product was deleted
      unit: order.productId ? order.productId.unit : null,
      email: order.email,
      orderQuantity: order.orderQuantity,
      priceAtOrder: order.priceAtOrder,
      total: order.orderQuantity * order.priceAtOrder,
    }));

    const totalRevenue = byProduct.reduce((sum, item) => sum + item.revenue, 0);
    const totalQuantity = byProduct.reduce((sum, item) => sum + item.unitsSold, 0);

    res.json({ totalRevenue, totalQuantity, orderCount: details.length, byProduct, details });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = { salesReport };