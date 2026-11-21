// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const Order = require("../models/Order");

// CONTROLLER FUNCTIONS +++++++++++++++++++++++++++++++++++++++++++++++

/**
 * salesReport
 * Totals Completed orders per product, using priceAtOrder so later price
 * changes don't rewrite history (merchant Sales Report page).
 * @param {Request} req - query ?from=YYYY-MM-DD&to=YYYY-MM-DD (both optional)
 * @param {Response} res
 * Returns: 200 { totalRevenue, totalQuantity, byProduct: [{ productId, productName, unit, unitsSold, revenue }] };
 *          400 { message } if a date is invalid; 500 on a database error.
 */
async function salesReport(req, res) {
  try {
    const match = { orderStatus: 1 };

    if (req.query.from || req.query.to) {
      match.dateOrdered = {};
      if (req.query.from) match.dateOrdered.$gte = new Date(req.query.from);
      if (req.query.to) {
        const to = new Date(req.query.to);
        to.setHours(23, 59, 59, 999); // include the whole last day
        match.dateOrdered.$lte = to;
      }
      if (Object.values(match.dateOrdered).some((date) => isNaN(date))) {
        return res.status(400).json({ message: "Dates must look like 2026-11-15." });
      }
    }

    const byProduct = await Order.aggregate([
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
    ]);

    const totalRevenue = byProduct.reduce((sum, item) => sum + item.revenue, 0);
    const totalQuantity = byProduct.reduce((sum, item) => sum + item.unitsSold, 0);
    res.json({ totalRevenue, totalQuantity, byProduct });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = { salesReport };