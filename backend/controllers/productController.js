// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const Product = require("../models/Product");
const Order = require("../models/Order");

// CONSTANTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

// Maps the ?sortBy= value from the URL to the real field name
const SORT_FIELDS = {
  name: "productName",
  type: "productType",
  price: "price",
  quantity: "productQuantity",
};

// CONTROLLER FUNCTIONS +++++++++++++++++++++++++++++++++++++++++++++++

/**
 * getProducts
 * Lists products, sorted by name, type, price or quantity, optionally only crops or poultry.
 * @param {Request} req - query ?sortBy=name|type|price|quantity&order=asc|desc&type=1|2
 *                        (defaults: name, asc, all types)
 * @param {Response} res
 * Returns: 200 with the list of products on success; 500 { message } on a database error.
 */
async function getProducts(req, res) {
  try {
    const field = SORT_FIELDS[req.query.sortBy] || "productName";
    const direction = req.query.order === "desc" ? -1 : 1;
    const { type } = req.query;
    if (type !== undefined && type !== "1" && type !== "2") {
      return res.status(400).json({ message: "Product type must be 1 (Crop) or 2 (Poultry)." });
    }
    const filter = type ? { productType: Number(type) } : {};
    const products = await Product.find(filter).sort({ [field]: direction });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

/**
 * getProduct
 * Gets one product by its _id.
 * @param {Request} req - params { id }
 * @param {Response} res
 * Returns: 200 with the product on success; 404 if not found; 400 if the id is invalid.
 */
async function getProduct(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

/**
 * addProduct
 * Adds a new product to the catalog.
 * @param {Request} req - body { productName, productDescription, productType, productQuantity, price, unit }
 * @param {Response} res
 * Returns: 201 with the new product on success; 400 { message } if a field is missing or invalid.
 */
async function addProduct(req, res) {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

/**
 * updateProduct
 * Edits a product's details or quantity, including restocking.
 * @param {Request} req - params { id }; body with the fields to change
 * @param {Response} res
 * Returns: 200 with the updated product on success; 404 if not found; 400 if invalid.
 */
async function updateProduct(req, res) {
  console.log("PUT body:", req.body);
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after", // return the product after the update
      runValidators: true,     // still check the schema rules (e.g. productType must be 1 or 2)
    });
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json(product);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

/**
 * deleteProduct
 * Removes a product from the catalog.
 * @param {Request} req - params { id }
 * @param {Response} res
 * Returns: 200 { message } on success; 404 if not found; 400 if the id is invalid.
 */
async function deleteProduct(req, res) {
  try {
    if (await Order.exists({ productId: req.params.id, orderStatus: 0 })) {
      return res.status(400).json({ message: "This product has pending orders. Confirm or cancel them first." });
    }
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json({ message: "Product deleted." });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
}

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = { getProducts, getProduct, addProduct, updateProduct, deleteProduct };