
// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Product = require("./models/Product");
const Order = require("./models/Order");

// CONSTANTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/kubo";

const ACCOUNTS = [
  // Merchants
  { firstName: "Plutarch", lastName: "Heavensbee", email: "da.merchant@test.com", password: "plutarch", userType: "merchant" },
  
  // Customers
  { firstName: "Katniss", lastName: "Everdeen", email: "customer@test.com", password: "katniss1", userType: "customer" },
  { firstName: "Peeta", lastName: "Mellark", email: "peeta.mellark@test.com", password: "peeta123", userType: "customer" },
  { firstName: "Gale", lastName: "Hawthorne", email: "gale.hawthorne@test.com", password: "gale12345", userType: "customer" },
  { firstName: "Primrose", lastName: "Everdeen", email: "primrose.everdeen@test.com", password: "primrose", userType: "customer" },
  { firstName: "Haymitch", lastName: "Abernathy", email: "haymitch.abernathy@test.com", password: "haymitch", userType: "customer" },
  { firstName: "Effie", lastName: "Trinket", email: "effie123", password: "effie123", userType: "customer" },
  { firstName: "Finnick", lastName: "Odair", email: "finnick.odair@test.com", password: "finnick1", userType: "customer" },
  { firstName: "Johanna", lastName: "Mason", email: "johanna.mason@test.com", password: "johanna1", userType: "customer" },
  { firstName: "Cinna", lastName: "Designer", email: "cinna@test.com", password: "cinna123", userType: "customer" },
  { firstName: "Rue", lastName: "Seedling", email: "rue@test.com", password: "rue12345", userType: "customer" },
  { firstName: "Beetee", lastName: "Latier", email: "beetee.latier@test.com", password: "beetee12", userType: "customer" },
  { firstName: "Annie", lastName: "Cresta", email: "annie.cresta@test.com", password: "annie123", userType: "customer" },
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
  { productName: "Quail Eggs (Itlog ng Pugo)", productDescription: "Fresh quail eggs", productType: 2, productQuantity: 80, price: 10, unit: "piece" },
  { productName: "Sponge Gourd (Patola)", productDescription: "Tender sponge gourd", productType: 1, productQuantity: 150, price: 70, unit: "kg" },
  { productName: "Bottle Gourd (Upo)", productDescription: "Fresh bottle gourd", productType: 1, productQuantity: 170, price: 50, unit: "kg" },
  { productName: "Squash (Kalabasa)", productDescription: "Sweet yellow squash", productType: 1, productQuantity: 180, price: 40, unit: "kg" },
  { productName: "Chicken Breast", productDescription: "Fresh chicken breast", productType: 2, productQuantity: 110, price: 230, unit: "kg" },
  { productName: "Radish (Labanos)", productDescription: "Crunchy white radish", productType: 1, productQuantity: 190, price: 50, unit: "kg" },
  { productName: "Mustard Greens (Mustasa)", productDescription: "Fresh mustard leaves", productType: 1, productQuantity: 140, price: 60, unit: "kg" },
  { productName: "Ginger (Luya)", productDescription: "Fresh ginger root", productType: 1, productQuantity: 130, price: 150, unit: "kg" },
  { productName: "Sesame (Linga)", productDescription: "Locally grown sesame seeds", productType: 1, productQuantity: 90, price: 250, unit: "kg" },
];

// ORDERS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
// orderStatus: 0 = Pending, 1 = Completed, 2 = Canceled

const ORDERS = [
  // 2025 Orders
  { productName: "Tomato (Kamatis)", email: "customer@test.com", orderQuantity: 5, orderStatus: 1, dateOrdered: "2025-03-15", time: "09:30 AM" },
  { productName: "Eggplant (Talong)", email: "peeta.mellark@test.com", orderQuantity: 3, orderStatus: 1, dateOrdered: "2025-05-22", time: "11:20 AM" },
  { productName: "Ginger (Luya)", email: "primrose.everdeen@test.com", orderQuantity: 2, orderStatus: 1, dateOrdered: "2025-07-14", time: "08:15 AM" },
  { productName: "Chicken Eggs", email: "customer@test.com", orderQuantity: 2, orderStatus: 1, dateOrdered: "2025-08-21", time: "10:15 AM" },
  { productName: "Peanut (Mani)", email: "haymitch.abernathy@test.com", orderQuantity: 3, orderStatus: 1, dateOrdered: "2025-09-26", time: "03:45 PM" },
  { productName: "Jicama (Singkamas)", email: "annie.cresta@test.com", orderQuantity: 5, orderStatus: 1, dateOrdered: "2025-10-29", time: "07:30 AM" },
  { productName: "Onion (Sibuyas)", email: "gale.hawthorne@test.com", orderQuantity: 4, orderStatus: 1, dateOrdered: "2025-11-23", time: "02:00 PM" },
  { productName: "Quail Eggs (Itlog ng Pugo)", email: "effie.trinket@test.com", orderQuantity: 10, orderStatus: 1, dateOrdered: "2025-12-28", time: "11:00 AM" },

  // 2026 Orders
  { productName: "Winged Bean (Sigarilyas)", email: "finnick.odair@test.com", orderQuantity: 3, orderStatus: 1, dateOrdered: "2026-01-29", time: "07:50 AM" },
  { productName: "Squash (Kalabasa)", email: "gale.hawthorne@test.com", orderQuantity: 5, orderStatus: 2, dateOrdered: "2026-02-25", time: "09:00 AM" },
  { productName: "Radish (Labanos)", email: "johanna.mason@test.com", orderQuantity: 4, orderStatus: 1, dateOrdered: "2026-03-30", time: "08:30 AM" },
  { productName: "Winter Melon (Kundol)", email: "effie.trinket@test.com", orderQuantity: 2, orderStatus: 0, dateOrdered: "2026-04-02", time: "09:45 AM" },
  { productName: "Salted Eggs", email: "haymitch.abernathy@test.com", orderQuantity: 6, orderStatus: 1, dateOrdered: "2026-06-27", time: "04:10 PM" },
  { productName: "Bottle Gourd (Upo)", email: "cinna@test.com", orderQuantity: 3, orderStatus: 1, dateOrdered: "2026-07-01", time: "09:10 AM" },
  { productName: "Sesame (Linga)", email: "beetee.latier@test.com", orderQuantity: 1, orderStatus: 1, dateOrdered: "2026-11-28", time: "03:30 PM" },
  { productName: "Tomato (Kamatis)", email: "customer@test.com", orderQuantity: 1, orderStatus: 0, dateOrdered: "2026-12-01", time: "08:45 AM" },
  { productName: "Mustard Greens (Mustasa)", email: "johanna.mason@test.com", orderQuantity: 2, orderStatus: 2, dateOrdered: "2026-12-01", time: "02:20 PM" },
  { productName: "Whole Chicken", email: "peeta.mellark@test.com", orderQuantity: 2, orderStatus: 0, dateOrdered: "2026-12-02", time: "01:30 PM" },
  { productName: "Chicken Breast", email: "primrose.everdeen@test.com", orderQuantity: 1, orderStatus: 0, dateOrdered: "2026-12-03", time: "10:30 AM" },
  { productName: "Yardlong Bean (Sitaw)", email: "finnick.odair@test.com", orderQuantity: 2, orderStatus: 0, dateOrdered: "2026-12-03", time: "01:15 PM" },
  { productName: "Tomato (Kamatis)", email: "rue@test.com", orderQuantity: 2, orderStatus: 0, dateOrdered: "2026-12-03", time: "10:00 AM" },
];

// DATE FUNCTION +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

/* Helper function to fix the time being showed in sales report */

function convertTo24Hour(time) {
  const [timePart, modifier] = time.split(" ");
  let [hours, minutes] = timePart.split(":");

  hours = Number(hours);

  if (modifier === "PM" && hours !== 12) hours += 12;
  if (modifier === "AM" && hours === 12) hours = 0;

  return `${String(hours).padStart(2, "0")}:${minutes}`;
}

// SEED +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to", mongoose.connection.host, mongoose.connection.name);

// Accounts: Create/update customers
for (const account of ACCOUNTS) {
  const hashedPassword = await bcrypt.hash(account.password, 10);

  await User.updateOne(
    { email: account.email },
    {
      $set: {
        firstName: account.firstName,
        lastName: account.lastName,
        email: account.email,
        password: hashedPassword,
        userType: account.userType
      }
    },
    { upsert: true }
  );

  console.log(`Created/updated ${account.userType}: ${account.email}`);
}

  // Products: Create/update products
  for (const product of PRODUCTS) {
    await Product.updateOne(
      { productName: product.productName },
      { $set: product },
      { upsert: true }
    );
  }
  console.log(`Created/updated ${PRODUCTS.length} products`);

  // Orders: Replace existing orders with seed data
  const products = await Product.find({});
  const productMap = new Map(
    products.map(product => [product.productName, product])
  );

  const seededOrders = ORDERS.map(order => {
    const product = productMap.get(order.productName);

    if (!product) {
      throw new Error(`Product not found: ${order.productName}`);
    }

    return {
      productId: product._id,
      orderQuantity: order.orderQuantity,
      orderStatus: order.orderStatus,
      email: order.email,
      dateOrdered: new Date(`${order.dateOrdered}T${convertTo24Hour(order.time)}:00+08:00`),
      time: order.time,
      priceAtOrder: product.price
    };
  });

  await Order.deleteMany({});
  await Order.insertMany(seededOrders);
  console.log(`Created ${seededOrders.length} orders`);

  await mongoose.disconnect();
}

seed().catch(err => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
