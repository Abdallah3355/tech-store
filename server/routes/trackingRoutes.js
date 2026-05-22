const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  getTrackingByOrder,
  addTrackingUpdate,
} = require("../controllers/trackingController");

// ✅ PROTECTED ROUTES
router.get("/:orderId", authMiddleware, getTrackingByOrder);
router.post("/:orderId", authMiddleware, addTrackingUpdate);

module.exports = router;