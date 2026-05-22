const express = require("express");
const router = express.Router();

const {
  getDashboardStats,
  getSalesAnalytics,
} = require("../controllers/dashboardController");

router.get("/", getDashboardStats);
router.get("/analytics", getSalesAnalytics);

module.exports = router;