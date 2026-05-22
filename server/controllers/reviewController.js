const { pool } = require("../config/db");

// GET reviews for one product
const getReviewsByProduct = async (req, res) => {
  try {
    const { productId } = req.params;

    const [reviews] = await pool.query(
      `
      SELECT
        r.id,
        r.user_id,
        r.product_id,
        r.rating,
        r.comment,
        r.created_at,
        u.full_name
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.product_id = ?
      ORDER BY r.created_at DESC
      `,
      [productId]
    );

    const [[summary]] = await pool.query(
      `
      SELECT
        COUNT(*) AS totalReviews,
        COALESCE(AVG(rating), 0) AS averageRating
      FROM reviews
      WHERE product_id = ?
      `,
      [productId]
    );

    return res.status(200).json({
      success: true,
      reviews,
      summary: {
        totalReviews: Number(summary.totalReviews || 0),
        averageRating: Number(summary.averageRating || 0),
      },
    });
  } catch (error) {
    console.error("Get reviews error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch reviews",
    });
  }
};

// ADD review
const addReview = async (req, res) => {
  try {
    const { productId } = req.params;
    const { userId, rating, comment } = req.body;

    if (!userId || !rating) {
      return res.status(400).json({
        success: false,
        message: "User and rating are required",
      });
    }

    const numericRating = Number(rating);

    if (numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    const [existing] = await pool.query(
      `
      SELECT id
      FROM reviews
      WHERE user_id = ? AND product_id = ?
      `,
      [userId, productId]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "You already reviewed this product",
      });
    }

    await pool.query(
      `
      INSERT INTO reviews (user_id, product_id, rating, comment)
      VALUES (?, ?, ?, ?)
      `,
      [userId, productId, numericRating, comment || ""]
    );

    return res.status(201).json({
      success: true,
      message: "Review added successfully",
    });
  } catch (error) {
    console.error("Add review error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to add review",
    });
  }
};

// DELETE review (admin or own review, if you want later)
const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.query(
      `SELECT id FROM reviews WHERE id = ?`,
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    await pool.query(`DELETE FROM reviews WHERE id = ?`, [id]);

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error("Delete review error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to delete review",
    });
  }
};

// ADMIN: get all reviews
const getAllReviews = async (req, res) => {
  try {
    const [reviews] = await pool.query(
      `
      SELECT
        r.id,
        r.rating,
        r.comment,
        r.created_at,
        u.full_name,
        p.name AS product_name
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      JOIN products p ON r.product_id = p.id
      ORDER BY r.created_at DESC
      `
    );

    return res.status(200).json({
      success: true,
      reviews,
    });
  } catch (error) {
    console.error("Get all reviews error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch reviews",
    });
  }
};

module.exports = {
  getReviewsByProduct,
  addReview,
  deleteReview,
  getAllReviews,
};