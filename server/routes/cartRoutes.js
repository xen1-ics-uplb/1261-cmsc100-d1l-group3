// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const express = require("express");
const { getCart, addToCart, updateCartItem, removeCartItem } = require("../controllers/cartController");
const { requireAuth, requireCustomer } = require("../middleware/auth");

// ROUTES +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

/**
 * Cart routes, mounted at /api/cart. Customers only.
 *   GET    /             the signed-in customer's cart with totals
 *   POST   /             add a product { productId, quantity? }
 *   PATCH  /:productId   set a product's quantity { quantity }
 *   DELETE /:productId   remove a product
 */
const router = express.Router();

router.use(requireAuth, requireCustomer);

router.get("/", getCart);
router.post("/", addToCart);
router.patch("/:productId", updateCartItem);
router.delete("/:productId", removeCartItem);

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = router;