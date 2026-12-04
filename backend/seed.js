// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Product = require("./models/Product");

// CONSTANTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/kubo";
const PASSWORD = "password123"; // development only

const ACCOUNTS = [
  // Merchants
  { firstName: "Test", lastName: "Merchant", email: "merchant@test.com", userType: "merchant" },
  { firstName: "Plutarch", lastName: "Heavensbee", email: "da.merchant@test.com", userType: "merchant" },

  // Customers (Hunger Games characters)
  { firstName: "Katniss", lastName: "Everdeen", email: "customer@test.com", userType: "customer" },
  { firstName: "Peeta", lastName: "Mellark", email: "peeta.mellark@test.com", userType: "customer" },
  { firstName: "Gale", lastName: "Hawthorne", email: "gale.hawthorne@test.com", userType: "customer" },
  { firstName: "Primrose", lastName: "Everdeen", email: "primrose.everdeen@test.com", userType: "customer" },
  { firstName: "Haymitch", lastName: "Abernathy", email: "haymitch.abernathy@test.com", userType: "customer" },
  { firstName: "Effie", lastName: "Trinket", email: "effie.trinket@test.com", userType: "customer" },
  { firstName: "Finnick", lastName: "Odair", email: "finnick.odair@test.com", userType: "customer" },
  { firstName: "Johanna", lastName: "Mason", email: "johanna.mason@test.com", userType: "customer" },
  { firstName: "Cinna", lastName: "Designer", email: "cinna@test.com", userType: "customer" },
  { firstName: "Rue", lastName: "Seedling", email: "rue@test.com", userType: "customer" },
  { firstName: "Beetee", lastName: "Latier", email: "beetee.latier@test.com", userType: "customer" },
  { firstName: "Annie", lastName: "Cresta", email: "annie.cresta@test.com", userType: "customer" },
];

// productType: 1 = Crop, 2 = Poultry
const PRODUCTS = [
  { productName: "Tomato (Kamatis)", productDescription: "Fresh ripe tomatoes", productType: 1, productQuantity: 300, price: 80, unit: "kg" },
  { productName: "Chicken Eggs", productDescription: "Fresh farm chicken eggs", productType: 2, productQuantity: 120, price: 240, unit: "tray" },
  { productName: "Jicama (Singkamas)", productDescription: "Crisp, sweet jicama", productType: 1, productQuantity: 180, price: 50, unit: "kg" },
  { productName: "Garlic (Bawang)", productDescription: "Native garlic bulbs", productType: 1, productQuantity: 120, price: 350, unit: "kg" },
  { productName: "Whole Chicken", productDescription: "Dressed native chicken", productType: 2, productQuantity: 90, price: 190, unit: "kg" },
  { productName: "Eggplant (Talong)", productDescription: "Long purple eggplant", productType: 1, productQuantity: 250, price: 80, unit: "kg" },
  { productName: "Winged Bean (Sigarilyas)", productDescription: "Tender winged beans", productType: 1, productQuantity: 140, price: 90, unit: "kg" },
  { productName: "Peanut (Mani)", productDescription: "Freshly harvested peanuts", productType: 1, productQuantity: 200, price: 120, unit: "kg" },
  { productName: "Salted Eggs", productDescription: "Red salted duck eggs", productType: 2, productQuantity: 100, price: 20, unit: "piece" },
  { productName: "Yardlong Bean (Sitaw)", productDescription: "Crisp string beans", productType: 1, productQuantity: 220, price: 80, unit: "kg" },
  { productName: "Hyacinth Bean (Bataw)", productDescription: "Fresh hyacinth beans", productType: 1, productQuantity: 130, price: 100, unit: "kg" },
  { productName: "Onion (Sibuyas)", productDescription: "Red onions", productType: 1, productQuantity: 260, price: 120, unit: "kg" },
  { productName: "Lima Bean (Patani)", productDescription: "Fresh lima beans", productType: 1, productQuantity: 110, price: 110, unit: "kg" },
  { productName: "Winter Melon (Kundol)", productDescription: "Large wax gourd", productType: 1, productQuantity: 160, price: 50, unit: "kg" },
  { productName: "Duck Eggs (Itlog na Pato)", productDescription: "Fresh duck eggs", productType: 2, productQuantity: 80, price: 10, unit: "piece" },
  { productName: "Sponge Gourd (Patola)", productDescription: "Tender sponge gourd", productType: 1, productQuantity: 150, price: 70, unit: "kg" },
  { productName: "Bottle Gourd (Upo)", productDescription: "Fresh bottle gourd", productType: 1, productQuantity: 170, price: 50, unit: "kg" },
  { productName: "Squash (Kalabasa)", productDescription: "Sweet yellow squash", productType: 1, productQuantity: 180, price: 40, unit: "kg" },
  { productName: "Chicken Breast", productDescription: "Fresh chicken breast", productType: 2, productQuantity: 110, price: 230, unit: "kg" },
  { productName: "Radish (Labanos)", productDescription: "Crunchy white radish", productType: 1, productQuantity: 190, price: 50, unit: "kg" },
  { productName: "Mustard Greens (Mustasa)", productDescription: "Fresh mustard leaves", productType: 1, productQuantity: 140, price: 60, unit: "kg" },
  { productName: "Ginger (Luya)", productDescription: "Fresh ginger root", productType: 1, productQuantity: 130, price: 150, unit: "kg" },
  { productName: "Sesame (Linga)", productDescription: "Locally grown sesame seeds", productType: 1, productQuantity: 90, price: 250, unit: "kg" },
];

// SEED +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

/**
 * seed
 *
 * Reads/assumes: MongoDB is running. Safe to rerun, because accounts are matched
 *                by email and products are wiped before being inserted again.
 */
async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to", mongoose.connection.host, mongoose.connection.name);
  const hashedPassword = await bcrypt.hash(PASSWORD, 10);

  // Accounts: Remove old customers first while merchants are updated only
  await User.deleteMany({ userType: "customer" });

  for (const account of ACCOUNTS) {
    await User.updateOne(
      { email: account.email },
      { $set: { ...account, password: hashedPassword } },
      { upsert: true }
    );
    console.log(`Created/updated ${account.userType}: ${account.email}`);
  }

  // Products: Remove old products first while items above are added
  await Product.deleteMany({});
  await Product.insertMany(PRODUCTS);
  console.log(`Created ${PRODUCTS.length} products`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
