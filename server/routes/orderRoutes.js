const express = require("express");
const router = express.Router();
const { pool } = require("../config/db");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderTracking,
  updateOrderStatus,
  cancelOrder,
} = require("../controllers/orderController");

router.post("/", authMiddleware, createOrder);

router.get("/", adminMiddleware, getAllOrders);

router.get("/user/:userId", authMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;

    if (req.user.id != userId && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const [orders] = await pool.query(
      `
      SELECT
        o.*,
        p.payment_method,
        p.payment_status,
        p.transaction_id,
        p.paid_at
      FROM orders o
      LEFT JOIN payments p ON o.id = p.order_id
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC
      `,
      [userId]
    );

    for (const order of orders) {
      const [items] = await pool.query(
        `
        SELECT
          product_id,
          product_name,
          price,
          quantity
        FROM order_items
        WHERE order_id = ?
        `,
        [order.id]
      );

      order.items = items || [];
    }

    return res.json({
      success: true,
      orders,
    });
  } catch (err) {
    console.error("Get user orders error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
});

router.get("/:id", authMiddleware, getOrderById);

router.put("/:id/status", adminMiddleware, updateOrderStatus);

router.put("/:id/tracking", adminMiddleware, updateOrderTracking);

router.put("/:id/cancel", authMiddleware, cancelOrder);

module.exports = router;