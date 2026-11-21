// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

// CONSTANTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/farm-to-table";
const PASSWORD = "password123"; // development only

const ACCOUNTS = [
  { firstName: "Test", lastName: "Merchant", email: "merchant@test.com", userType: "merchant" },
  { firstName: "Test", lastName: "Customer", email: "customer@test.com", userType: "customer" },
];

// SEED +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

/**
 * seed
 * Creates a placeholder merchant and customer if they don't exist yet.
 * Reads/assumes: MongoDB is running. Safe to run more than once, because
 *                existing emails are skipped.
 */
async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to", mongoose.connection.host, mongoose.connection.name);
  const hashedPassword = await bcrypt.hash(PASSWORD, 10);

  for (const account of ACCOUNTS) {
    if (await User.findOne({ email: account.email })) {
      console.log(`Skipped (already exists): ${account.email}`);
      continue;
    }
    await User.create({ ...account, password: hashedPassword });
    console.log(`Created ${account.userType}: ${account.email}`);
  }

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
}); 