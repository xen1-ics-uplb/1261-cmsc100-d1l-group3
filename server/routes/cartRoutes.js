// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const router = require("express").Router();
const { getCart, addToCart, updateCartItem, removeCartItem } = require("../controllers/cartController");
const { requireAuth } = require("../middleware/auth");


// ROUTES +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
router.use(requireAuth);

router.get("/", getCart);
router.post("/items", addToCart);
router.patch("/items/:productId", updateCartItem);
router.delete("/items/:productId", removeCartItem);

// EXPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = router;