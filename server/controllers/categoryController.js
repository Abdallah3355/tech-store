const { pool } = require("../config/db");

const getAllCategories = async (req, res) => {
  try {
    const [categories] = await pool.query(`
      SELECT id, name, description
      FROM categories
      ORDER BY name ASC
    `);

    return res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error("Get categories error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
    });
  }
};

module.exports = {
  getAllCategories,
};