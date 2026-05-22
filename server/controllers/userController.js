const { pool } = require("../config/db");

const getAllUsers = async (req, res) => {
  try {
    const [users] = await pool.query(
      `
      SELECT 
        id,
        full_name,
        email,
        phone,
        address,
        role,
        created_at
      FROM users
      ORDER BY created_at DESC
      `
    );

    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    console.error("Get users error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch users",
    });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const allowedRoles = ["admin", "customer"];

    if (!role || !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role value",
      });
    }

    const [existing] = await pool.query(
      `SELECT id, role FROM users WHERE id = ?`,
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await pool.query(
      `
      UPDATE users
      SET role = ?
      WHERE id = ?
      `,
      [role, id]
    );

    return res.status(200).json({
      success: true,
      message: "User role updated successfully",
    });
  } catch (error) {
    console.error("Update user role error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to update user role",
    });
  }
};

module.exports = {
  getAllUsers,
  updateUserRole,
};