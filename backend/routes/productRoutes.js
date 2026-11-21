// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const express = require("express");
const {
  getProducts,
  getProduct,
  addProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { requireAuth, requireMerchant } = require("../middleware/auth");

// ROUTES +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

/**
 * Product routes, mounted at /api/products
 *   GET    /       list products (?sortBy=&order=&type=)
 *   GET    /:id    one product
 *   POST   /       add a product
 *   PUT    /:id    edit a product (also used for restocking)
 *   DELETE /:id    delete a product
 * Note: sign-in and merchant-only protection are added in Milestone 2.
 */
const router = express.Router();

router.get("/", getProducts);
router.get("/:id", getProduct);
router.post("/", requireAuth, requireMerchant, addProduct); //Auth requirement
router.put("/:id", requireAuth, requireMerchant, updateProduct);
router.delete("/:id", requireAuth, requireMerchant, deleteProduct);

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = router;