// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const express = require("express");
const {
  getProducts,
  getProduct,
  addProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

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
router.post("/", addProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = router;