// IMPORTS ++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
const express = require("express");
const { salesReport } = require("../controllers/reportController");
const { requireAuth, requireMerchant } = require("../middleware/auth");

// ROUTES +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

/**
 * Report routes, mounted at /api/reports. Merchants only.
 *   GET /sales   completed-sales totals per product (?from=&to=)
 */
const router = express.Router();

router.get("/sales", requireAuth, requireMerchant, salesReport);

// EXPORT +++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
module.exports = router;