// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const express = require("express");
const { checkout, getMyOrders, cancelOrder } = require("../controllers/customerOrderController");
const { requireAuth, requireCustomer } = require("../middleware/auth");

// ROUTES +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

/**
 * Customer order routes, mounted at /api/orders. Customers only.
 *   POST  /             checkout: cart → pending orders
 *   GET   /mine         my orders, newest first
 *   PATCH /:id/cancel   cancel my order (Pending only)
 * Note: protection is added per route, not with router.use, because Jmil's merchant
 *       order routes share the /api/orders path and must not hit requireCustomer.
 */
const router = express.Router();

router.post("/", requireAuth, requireCustomer, checkout);
router.get("/mine", requireAuth, requireCustomer, getMyOrders);
router.patch("/:id/cancel", requireAuth, requireCustomer, cancelOrder);

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = router;