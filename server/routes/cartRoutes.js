const express = require("express");
const router = express.Router();

const {
  getCart,
  addToCart,
  updateQuantity,
  removeItem,
  clearCart,
} = require("../controllers/cartController");

router.get("/:userId", getCart);
router.post("/add", addToCart);
router.put("/:id", updateQuantity);
router.delete("/:id", removeItem);
router.delete("/clear/:userId", clearCart);

module.exports = router;