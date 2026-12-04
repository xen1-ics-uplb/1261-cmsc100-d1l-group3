// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const mongoose = require("mongoose");

// DATABASE SETUP +++++++++++++++++++++++++++++++++++++++++++++++++++++
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/kubo";

/**
 * connectDB
 * Opens the Mongoose connection to the local MongoDB server.
 * Reads/assumes: MongoDB is running locally on port 27017.
 * Returns: a Promise that resolves to the connection on success;
 *          rejects with the connection error if MongoDB is not running.
 */
async function connectDB() {
  await mongoose.connect(MONGODB_URI);
  console.log(`MongoDB connected: ${mongoose.connection.name}`);
  return mongoose.connection;
}

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = connectDB;