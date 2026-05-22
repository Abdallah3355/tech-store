const { pool } = require("../config/db");

// GET tracking (SECURE - FIXED)
const getTrackingByOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    // ✅ CHECK AUTH
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const currentUserId = req.user.id;
    const currentUserRole = req.user.role;

    // GET ORDER
    const [orderRows] = await pool.query(
      `SELECT id, user_id FROM orders WHERE id = ?`,
      [orderId]
    );

    if (orderRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const order = orderRows[0];

    // ✅ FIXED ACCESS CHECK
    if (
      currentUserRole !== "admin" &&
      Number(order.user_id) !== Number(currentUserId)
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied: This order is not yours",
      });
    }

    // GET TRACKING
    const [tracking] = await pool.query(
      `
      SELECT id, order_id, user_id, status, location, lat, lng, updated_at
      FROM delivery_tracking
      WHERE order_id = ?
      ORDER BY updated_at ASC, id ASC
      `,
      [orderId]
    );

    return res.status(200).json({
      success: true,
      tracking,
    });
  } catch (error) {
    console.error("Tracking error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch tracking",
    });
  }
};

// ADD tracking update (ADMIN or SYSTEM)
const addTrackingUpdate = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, location, lat, lng } = req.body;

    // ✅ AUTH REQUIRED
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const userId = req.user.id;

    if (!status || !location) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    const safeLat =
      lat !== null && lat !== undefined && lat !== ""
        ? Number(lat)
        : null;

    const safeLng =
      lng !== null && lng !== undefined && lng !== ""
        ? Number(lng)
        : null;

    await pool.query(
      `
      INSERT INTO delivery_tracking
      (order_id, user_id, status, location, lat, lng)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [orderId, userId, status, location, safeLat, safeLng]
    );

    return res.status(201).json({
      success: true,
      message: "Tracking update added",
    });
  } catch (error) {
    console.error("Add tracking error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to add tracking",
    });
  }
};

module.exports = {
  getTrackingByOrder,
  addTrackingUpdate,
};