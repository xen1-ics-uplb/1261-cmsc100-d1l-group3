// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const express = require("express");
const { getUsers, promoteUser } = require("../controllers/userController");
const { requireAuth, requireMerchant } = require("../middleware/auth");

// ROUTES +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

/**
 * User routes, mounted at /api/users
 *   GET /    list users with totals (merchant user list)
 * 	 Promote user into merchant export
 */
const router = express.Router();

router.get("/", requireAuth, requireMerchant, getUsers); //Auth requirement
router.patch("/:id/promote", requireAuth, requireMerchant, promoteUser);

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = router;