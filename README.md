# CMSC 100 Final Project
Section D1L | Group 3

**Tech stack:** React (Vite) + Node.js + Express + MongoDB (Mongoose)

## Project Features

Kubo is an online marketplace where customers buy crops and poultry from the Department of Agriculture (DA), and DA merchants manage the catalog, orders and sales.

### Customer

- **Sign up and sign in.** Customers create an account with their name, email and a password of at least 8 characters. The session stays signed in for one day, even after a page refresh.
- **Shop.** Customers browse products by category (All, Crops, Poultry) and sort by name, type, price or stock, ascending or descending.
- **Cart.** Customers add products, change quantities with − / +, and remove items. The cart is saved in the database, so it is still there after signing out. A product can't be added past its available stock.
- **Checkout.** Payment is cash on delivery. Placing an order turns each cart item into a Pending order and empties the cart.
- **My Orders.** Customers see every order with its price, total, date, time and status (Pending, Completed or Canceled). An order can be canceled while it is still Pending.

### Merchant (DA)

- **Dashboard.** Shows total products, orders, customers, pending and completed orders, and total revenue. It also lists products with 5 or fewer units left and the five most recent orders.
- **Products.** Merchants add, edit and delete products: name, description, type, price, unit (kg, tray or piece) and stock. Restocking is done by editing the stock. A product with pending orders can't be deleted.
- **Orders.** Merchants filter orders by status and confirm or cancel Pending orders. Stock only goes down when an order is confirmed, and an order can't be confirmed if there isn't enough stock.
- **Users.** Merchants list all users, filter by account type, view a user's details, and promote a customer to merchant.
- **Sales Report.** Covers completed orders only, filtered by a date range or a quick range (last 7 days, this month, this year). It shows total orders, quantity and revenue, a weekly, monthly or annual summary with each period's top product, sales per product, and every completed order. Revenue uses the price at the time of the order, so later price changes don't affect past sales. Dates follow Philippine time.

## Website Walkthrough
<img width="1099" height="484" alt="image" src="https://github.com/user-attachments/assets/3361c251-746b-4c7f-a9ac-f0ab3f35617b" />

<img width="1196" height="659" alt="image" src="https://github.com/user-attachments/assets/e4a2446b-52bd-480c-97ea-8017833ef525" />

<img width="1180" height="553" alt="image" src="https://github.com/user-attachments/assets/a389379d-42d3-47de-ab62-3fa663f1a372" />

<img width="1241" height="676" alt="image" src="https://github.com/user-attachments/assets/b107e399-fba7-4b3f-a739-12c7c578b8dd" />

<img width="820" height="656" alt="image" src="https://github.com/user-attachments/assets/e7f612dd-46a0-4e9b-a1f4-547ecd757a70" />

<img width="1105" height="508" alt="image" src="https://github.com/user-attachments/assets/80f4881e-f81f-4341-b1b6-d1db04d71950" />

<img width="974" height="580" alt="image" src="https://github.com/user-attachments/assets/6d9830d9-bcaf-44ca-948c-7ce45e50daa3" />

<img width="994" height="534" alt="image" src="https://github.com/user-attachments/assets/f600fd6b-3a35-4ecf-be2e-fbacecf28124" />

<img width="698" height="466" alt="image" src="https://github.com/user-attachments/assets/161e66ae-7042-4e92-8b2e-c57d959f6cda" />

<img width="890" height="467" alt="image" src="https://github.com/user-attachments/assets/bcba0ef0-a933-400f-adc8-d23daa8a19bc" />

<img width="994" height="602" alt="image" src="https://github.com/user-attachments/assets/9118d60d-e755-4476-9dae-ba56964430bd" />

<img width="996" height="430" alt="image" src="https://github.com/user-attachments/assets/a3701cef-a4de-4e61-b372-0fd8562979f9" />

<img width="904" height="301" alt="image" src="https://github.com/user-attachments/assets/cc392616-36ce-499d-8d6d-c0470dc4f730" />

<img width="910" height="298" alt="image" src="https://github.com/user-attachments/assets/54dae3d2-1eba-41e7-b1e5-9a8fdcf93c58" />

<img width="946" height="595" alt="image" src="https://github.com/user-attachments/assets/6070aef9-ab09-482d-a49a-8772ae40a85c" />


## How to Use

Start the app first (see [How to Run](#how-to-run)), then open http://localhost:5173.

### As a customer

1. On the landing page, click **Sign up** and create an account, or click **Sign in** and use `customer@test.com` / `password123`.
2. In **Shop**, pick a category or a sort order, then click **Add to cart** on a product.
3. Click **Cart** in the top bar. Adjust quantities with − / +, or click **Remove**.
4. Click **Place Order**, then confirm. You'll be taken to **My Orders**.
5. In **My Orders**, click **Cancel** on a Pending order if you change your mind.
6. Click **Log out** when done.

### As a merchant

1. On the landing page, click **Merchant sign in** and use `merchant@test.com` / `password123`.
2. **Products:** click **Add Product** to add one, or **Edit** / **Delete** on a row.
3. **Orders:** click **Confirm** to complete a Pending order (this takes the stock) or **Cancel** to cancel it.
4. **Users:** click **View Details** on a user, then **Promote to Merchant** to give a customer merchant access.
5. **Sales Report:** choose a start and end date or a quick range, and pick **Weekly**, **Monthly** or **Annual** for the summary. Click **Clear Filter** to see all completed sales.
6. **Dashboard:** check stock alerts and recent orders at a glance.

A customer account can't sign in on the merchant page, and a merchant account can't sign in on the customer page.


## How to Run

**Requirements:** Node.js 18+, MongoDB Community Server running locally, MongoDB Compass (optional)

### First time setup

1. Make sure MongoDB is running (it uses the `kubo` database on `localhost:27017`).
2. In the `backend` folder, create a file named `.env` with this line (any long random text works):
   ```
   JWT_SECRET=replace-with-any-long-random-text
   ```
3. Install and start the **backend**:
   ```
   cd backend
   npm install
   node seed.js
   npm run dev
   ```
   `node seed.js` creates two test accounts (password `password123` for both):
   - Customer: `customer@test.com`
   - Merchant: `merchant@test.com`
4. In a **second terminal**, install and start the **frontend**:
   ```
   cd frontend
   npm install
   npm run dev
   ```
5. Open http://localhost:5173

### Running it again

1. Make sure MongoDB is running.
2. Terminal 1: `cd backend` then `npm run dev`
3. Terminal 2: `cd frontend` then `npm run dev`
4. Open http://localhost:5173

If pulling new changes, run `npm install` in both folders first.

## Team

- Alyssa Kristelle Dela Cruz
- Jmil Anchelo Bodiongan
- Max Miguel Castilan
- Justine Alexandra Ranara
- Mark Kennard Alde
