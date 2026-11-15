// IMPORTS +++++++++++++++++++++++++++++++++++++++++++++
const router = require("express").Router();
const {
    checkout,
    getMyOrders,
    cancelOrder,
    getAllOrders,
    updateOrderStatus,
} = require("../controllers/orderController");
const { requireAuth, requireMerchant } = require("../middleware/auth");

// ROUTES ++++++++++++++++++++++++++++++++++++++++++++++
// Merchant routes
router.get("/all", requireAuth, requireMerchant, getAllOrders);
router.patch("/:id/status", requireAuth, requireMerchant, updateOrderStatus);

// Customer routes
router.post("/checkout", requireAuth, checkout);
router.get("/", requireAuth, getMyOrders);
router.patch("/:id/cancel", requireAuth, cancelOrder);

//EXPORTS ++++++++++++++++++++++++++++++++++++++++++++++
module.exports = router;