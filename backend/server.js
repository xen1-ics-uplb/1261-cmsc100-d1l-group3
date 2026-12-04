// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
require("dotenv").config(); // npm i dotenv
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser"); // npm i cookie-parser (needed for auth)
const connectDB = require("./config/db");
const productRoutes = require("./routes/productRoutes");
const userRoutes = require("./routes/userRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const reportRoutes = require("./routes/reportRoutes");
const authRoutes = require("./routes/authRoutes");
const customerOrderRoutes = require("./routes/customerOrderRoutes");

// APP SETUP ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
if (!process.env.JWT_SECRET) { console.error("JWT_SECRET is missing from backend/.env"); process.exit(1); }

const PORT = process.env.PORT || 5000;
const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json()); // reads JSON request bodies into req.body
app.use(cookieParser()); // reads the login cookie into req.cookies

// ROUTES +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
app.get("/api/status", (req, res) => res.json({ message: "API is running." }));
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/users", userRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", customerOrderRoutes); 
app.use("/api/orders", orderRoutes);        
app.use("/api/reports", reportRoutes);

// 404 for unknown routes, then a last-resort error handler
app.use((req, res) => res.status(404).json({ message: "Route not found." }));
app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ message: err.message || "Server error." });
});

// SERVER STARTUP +++++++++++++++++++++++++++++++++++++++++++++++++++++
connectDB()
    .then(() => app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`)))
    .catch((err) => {
        console.error("Could not connect to MongoDB:", err.message);
        process.exit(1);
    });