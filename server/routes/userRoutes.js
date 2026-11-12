// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const express = require("express");
const { getUsers } = require("../controllers/userController");

// ROUTES +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

/**
 * User routes, mounted at /api/users
 *   GET /    list users with totals (merchant user list)
 * TO-ADD: merchant-only protection
 */
const router = express.Router();

router.get("/", getUsers);

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = router;