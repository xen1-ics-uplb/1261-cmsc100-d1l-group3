require("dotenv").config(); // loads JWT_SECRET from .env

// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const express = require("express");
const connectDB = require("./config/db");
const productRoutes = require("./routes/productRoutes");
const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const cartRoutes = require("./routes/cartRoutes");
const customerOrderRoutes = require("./routes/customerOrderRoutes");

// APP SETUP ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const PORT = 5000;
const app = express();

app.use(express.json()); // reads JSON request bodies into req.body

// ROUTES +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
app.get("/api/status", (req, res) => res.json({ message: "API is running." }));
app.use("/api/products", productRoutes);
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", customerOrderRoutes);
// SERVER STARTUP +++++++++++++++++++++++++++++++++++++++++++++++++++++

/**
 * Starts the server only after MongoDB connects.
 * Returns: logs the URL on success; logs the error and exits if MongoDB is not running.
 */
connectDB()
  .then(() => app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`)))
  .catch((err) => {
    console.error("Could not connect to MongoDB:", err.message);
    process.exit(1);
  });