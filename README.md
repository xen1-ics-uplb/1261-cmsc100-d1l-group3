# CMSC 100 Final Project
Section D1L | Group 3

**Tech stack:** React (Vite) + Node.js + Express + MongoDB (Mongoose)

## Project Features

TBA (features still being implemented)

## Website Walkthrough
<img width="1099" height="484" alt="image" src="https://github.com/user-attachments/assets/3361c251-746b-4c7f-a9ac-f0ab3f35617b" />

<img width="1196" height="659" alt="image" src="https://github.com/user-attachments/assets/e4a2446b-52bd-480c-97ea-8017833ef525" />

<img width="1180" height="553" alt="image" src="https://github.com/user-attachments/assets/a389379d-42d3-47de-ab62-3fa663f1a372" />



TBA (frontend pending)

## How to Use

TBA (guides to be added once frontend is available)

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
