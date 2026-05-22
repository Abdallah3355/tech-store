const { pool } = require("../config/db");

const getDashboardStats = async (req, res) => {
  try {
    const [[users]] = await pool.query(
      "SELECT COUNT(*) AS totalUsers FROM users"
    );

    const [[products]] = await pool.query(
      "SELECT COUNT(*) AS totalProducts FROM products"
    );

    const [[orders]] = await pool.query(
      "SELECT COUNT(*) AS totalOrders FROM orders"
    );

    const [[delivered]] = await pool.query(
      "SELECT COUNT(*) AS deliveredOrders FROM orders WHERE status = 'Delivered'"
    );

    const [[pending]] = await pool.query(
      `
      SELECT COUNT(*) AS pendingOrders
      FROM orders
      WHERE status IN ('Order Confirmed', 'Preparing', 'Shipped', 'Out for Delivery')
      `
    );

    const [[revenue]] = await pool.query(
      `
      SELECT COALESCE(SUM(total_amount), 0) AS totalRevenue
      FROM orders
      WHERE status <> 'Cancelled'
      `
    );

    const [[lowStock]] = await pool.query(
      `
      SELECT COUNT(*) AS lowStockProducts
      FROM products
      WHERE stock <= 5
      `
    );

    const [recentOrders] = await pool.query(
      `
      SELECT 
        o.id,
        o.total_amount,
        o.status,
        o.current_location,
        o.created_at,
        u.full_name,
        u.email
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
      LIMIT 5
      `
    );

    const [topProducts] = await pool.query(
      `
      SELECT
        p.id,
        p.name,
        p.stock,
        p.price,
        COALESCE(SUM(oi.quantity), 0) AS totalSold
      FROM products p
      LEFT JOIN order_items oi ON p.id = oi.product_id
      GROUP BY p.id, p.name, p.stock, p.price
      ORDER BY totalSold DESC, p.name ASC
      LIMIT 5
      `
    );

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers: users.totalUsers,
        totalProducts: products.totalProducts,
        totalOrders: orders.totalOrders,
        deliveredOrders: delivered.deliveredOrders,
        pendingOrders: pending.pendingOrders,
        totalRevenue: Number(revenue.totalRevenue || 0),
        lowStockProducts: lowStock.lowStockProducts,
      },
      recentOrders,
      topProducts,
    });
  } catch (error) {
    console.error("Dashboard stats error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
    });
  }
};

const getSalesAnalytics = async (req, res) => {
  try {
    const [ordersPerDay] = await pool.query(`
      SELECT 
        DATE(created_at) AS date,
        COUNT(*) AS totalOrders
      FROM orders
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `);

    const [revenuePerMonth] = await pool.query(`
      SELECT 
        DATE_FORMAT(created_at, '%Y-%m') AS month,
        COALESCE(SUM(total_amount), 0) AS revenue
      FROM orders
      WHERE status <> 'Cancelled'
      GROUP BY month
      ORDER BY month ASC
    `);

    return res.status(200).json({
      success: true,
      ordersPerDay,
      revenuePerMonth,
    });
  } catch (error) {
    console.error("Analytics error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch analytics",
    });
  }
};

module.exports = {
  getDashboardStats,
  getSalesAnalytics,
};