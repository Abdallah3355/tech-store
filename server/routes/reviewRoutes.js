const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
  getReviewsByProduct,
  addReview,
  deleteReview,
  getAllReviews,
} = require("../controllers/reviewController");

router.get("/", adminMiddleware, getAllReviews);

router.get("/product/:productId", getReviewsByProduct);

router.post("/product/:productId", authMiddleware, addReview);

router.delete("/:id", adminMiddleware, deleteReview);

module.exports = router;