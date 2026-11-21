// IMPORTS +++++++++++++++++++++++++++++++++++++++++++++
const router = require("express").Router();
const { getAllOrders, updateOrderStatus } = require("../controllers/orderController");
const { requireAuth, requireMerchant } = require("../middleware/auth");

// ROUTES ++++++++++++++++++++++++++++++++++++++++++++++
/**
 * Merchant order routes, mounted at /api/orders. Merchants only.
 *   GET   /all           every customer's orders (?status=0|1|2)
 *   PATCH /:id/status    confirm (1) or cancel (2) a pending order { status }
 * The customer routes are in customerOrderRoutes.js on the same path.
 */
router.get("/all", requireAuth, requireMerchant, getAllOrders);
router.patch("/:id/status", requireAuth, requireMerchant, updateOrderStatus);

// EXPORTS ++++++++++++++++++++++++++++++++++++++++++++++
module.exports = router;