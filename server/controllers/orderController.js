const { pool } = require("../config/db");

// CREATE ORDER + PAYMENT + DESTINATION CITY + STOCK UPDATE
const createOrder = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const {
      userId,
      cityName,
      shippingAddress,
      cartItems,
      totalAmount,
      paymentMethod,
    } = req.body;

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (Number(req.user.id) !== Number(userId) && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    if (
      !userId ||
      !cityName ||
      !shippingAddress ||
      !cartItems ||
      cartItems.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing order data",
      });
    }

    if (!paymentMethod) {
      return res.status(400).json({
        success: false,
        message: "Payment method is required",
      });
    }

    const [cityRows] = await connection.query(
      "SELECT city_name, lat, lng FROM cities WHERE city_name = ? LIMIT 1",
      [cityName]
    );

    if (cityRows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Selected city is not supported",
      });
    }

    const city = cityRows[0];

    const paymentStatus =
      paymentMethod === "Credit Card" ? "Paid" : "Pending";

    const paidAt =
      paymentMethod === "Credit Card" ? new Date() : null;

    const transactionId =
      paymentMethod === "Credit Card"
        ? `TXN-CARD-${Date.now()}`
        : `TXN-COD-${Date.now()}`;

    await connection.beginTransaction();

    // ✅ CHECK STOCK FIRST BEFORE CREATING ORDER
    for (const item of cartItems) {
      const productId = Number(item.product_id || item.id);
      const quantity = Number(item.quantity);

      const [productRows] = await connection.query(
        `
        SELECT id, name, stock
        FROM products
        WHERE id = ?
        LIMIT 1
        `,
        [productId]
      );

      if (productRows.length === 0) {
        await connection.rollback();
        return res.status(404).json({
          success: false,
          message: `Product not found for item: ${item.name || productId}`,
        });
      }

      const product = productRows[0];

      if (Number(product.stock) < quantity) {
        await connection.rollback();
        return res.status(400).json({
          success: false,
          message: `${product.name} does not have enough stock. Only ${product.stock} left.`,
        });
      }
    }

    const fullShippingAddress = `${shippingAddress}, ${city.city_name}`;

    const [orderResult] = await connection.query(
      `
      INSERT INTO orders
      (
        user_id,
        total_amount,
        payment_method,
        status,
        shipping_address,
        current_location,
        estimated_delivery,
        destination_lat,
        destination_lng,
        payment_status,
        city_name
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        userId,
        Number(totalAmount),
        paymentMethod,
        "Order Confirmed",
        fullShippingAddress,
        "Zahle Distribution Center",
        "3-5 business days",
        Number(city.lat),
        Number(city.lng),
        paymentStatus,
        city.city_name,
      ]
    );

    const orderId = orderResult.insertId;

    // ✅ INSERT ORDER ITEMS + DECREASE STOCK
    for (const item of cartItems) {
      const productId = Number(item.product_id || item.id);
      const quantity = Number(item.quantity);

      await connection.query(
        `
        INSERT INTO order_items
        (order_id, product_id, product_name, price, quantity)
        VALUES (?, ?, ?, ?, ?)
        `,
        [
          orderId,
          productId,
          item.name,
          Number(item.price),
          quantity,
        ]
      );

      await connection.query(
        `
        UPDATE products
        SET stock = stock - ?
        WHERE id = ? AND stock >= ?
        `,
        [quantity, productId, quantity]
      );
    }

    await connection.query(
      `
      INSERT INTO payments
      (
        transaction_id,
        order_id,
        payment_method,
        payment_status,
        paid_at
      )
      VALUES (?, ?, ?, ?, ?)
      `,
      [
        transactionId,
        orderId,
        paymentMethod,
        paymentStatus,
        paidAt,
      ]
    );

    await connection.query(
      `
      INSERT INTO delivery_tracking
      (order_id, user_id, status, location, lat, lng)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        orderId,
        userId,
        "Order Confirmed",
        "Zahle Distribution Center",
        33.84675,
        35.90203,
      ]
    );

    await connection.query(
      `
      INSERT INTO delivery_tracking
      (order_id, user_id, status, location, lat, lng)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        orderId,
        userId,
        "Preparing",
        "Warehouse - Zahle",
        33.84675,
        35.90203,
      ]
    );

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      orderId,
    });
  } catch (error) {
    await connection.rollback();
    console.error("Create order error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to create order",
    });
  } finally {
    connection.release();
  }
};

// GET ALL ORDERS
const getAllOrders = async (req, res) => {
  try {
    const [orders] = await pool.query(
      `
      SELECT
        o.*,
        u.full_name,
        u.email,
        p.transaction_id,
        p.payment_method,
        p.payment_status,
        p.paid_at
      FROM orders o
      JOIN users u ON o.user_id = u.id
      LEFT JOIN payments p ON o.id = p.order_id
      ORDER BY o.created_at DESC
      `
    );

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("Get orders error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
};

// GET SINGLE ORDER (SECURE)
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const [orders] = await pool.query(
      `
      SELECT
        o.*,
        u.full_name,
        u.email,
        p.transaction_id,
        p.payment_method,
        p.payment_status,
        p.paid_at
      FROM orders o
      JOIN users u ON o.user_id = u.id
      LEFT JOIN payments p ON o.id = p.order_id
      WHERE o.id = ?
      `,
      [id]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const order = orders[0];

    if (
      req.user.role !== "admin" &&
      Number(order.user_id) !== Number(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied: This order is not yours",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Get order error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch order",
    });
  }
};

// UPDATE ORDER STATUS
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: "Status is required",
      });
    }

    const [orders] = await pool.query(
      "SELECT id, status FROM orders WHERE id = ? LIMIT 1",
      [id]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const order = orders[0];

    if (order.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled orders cannot be updated",
      });
    }

    await pool.query(
      "UPDATE orders SET status = ? WHERE id = ?",
      [status, id]
    );

    return res.status(200).json({
      success: true,
      message: "Order status updated successfully",
    });
  } catch (err) {
    console.error("Update order status error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// UPDATE ORDER TRACKING
const updateOrderTracking = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, current_location, estimated_delivery } = req.body;

    const [orders] = await pool.query(
      "SELECT id, status FROM orders WHERE id = ? LIMIT 1",
      [id]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const order = orders[0];

    if (order.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled orders cannot be updated",
      });
    }

    const fields = [];
    const values = [];

    if (status) {
      fields.push("status = ?");
      values.push(status);
    }

    if (typeof current_location === "string") {
      fields.push("current_location = ?");
      values.push(current_location);
    }

    if (typeof estimated_delivery === "string") {
      fields.push("estimated_delivery = ?");
      values.push(estimated_delivery);
    }

    if (fields.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields to update",
      });
    }

    values.push(id);

    await pool.query(
      `
      UPDATE orders
      SET ${fields.join(", ")}
      WHERE id = ?
      `,
      values
    );

    return res.status(200).json({
      success: true,
      message: "Order updated successfully",
    });
  } catch (error) {
    console.error("Update order error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to update order",
    });
  }
};

// CANCEL ORDER (CUSTOMER)
const cancelOrder = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { id } = req.params;

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const currentUserId = req.user.id;

    const [orders] = await connection.query(
      `
      SELECT id, user_id, status
      FROM orders
      WHERE id = ?
      LIMIT 1
      `,
      [id]
    );

    if (orders.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const order = orders[0];

    if (Number(order.user_id) !== Number(currentUserId)) {
      return res.status(403).json({
        success: false,
        message: "You can only cancel your own order",
      });
    }

    if (
      order.status !== "Order Confirmed" &&
      order.status !== "Preparing"
    ) {
      return res.status(400).json({
        success: false,
        message: "This order can no longer be cancelled",
      });
    }

    await connection.beginTransaction();

    await connection.query(
      `
      UPDATE orders
      SET status = ?, current_location = ?
      WHERE id = ?
      `,
      ["Cancelled", "Cancelled by customer", id]
    );

    await connection.query(
      `
      INSERT INTO delivery_tracking
      (order_id, user_id, status, location, lat, lng)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [id, currentUserId, "Cancelled", "Cancelled by customer", null, null]
    );

    await connection.commit();

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
    });
  } catch (error) {
    await connection.rollback();
    console.error("Cancel order error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to cancel order",
    });
  } finally {
    connection.release();
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  updateOrderTracking,
  cancelOrder,
};