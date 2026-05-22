const { pool } = require("../config/db");

// GET OR CREATE CART
const getOrCreateCart = async (userId) => {
  const [existing] = await pool.query(
    "SELECT * FROM cart WHERE user_id = ?",
    [userId]
  );

  if (existing.length > 0) return existing[0];

  const [result] = await pool.query(
    "INSERT INTO cart (user_id) VALUES (?)",
    [userId]
  );

  return { id: result.insertId, user_id: userId };
};

// GET CART
const getCart = async (req, res) => {
  try {
    const { userId } = req.params;

    const cart = await getOrCreateCart(userId);

    const [items] = await pool.query(
      `
      SELECT 
        ci.id,
        ci.product_id,
        ci.quantity,
        p.name,
        p.price,
        p.image,
        p.stock,
        p.brand,
        p.category
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.cart_id = ?
      `,
      [cart.id]
    );

    return res.json({ success: true, cartItems: items });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false });
  }
};

// ADD TO CART (WITH STOCK CHECK)
const addToCart = async (req, res) => {
  try {
    const { userId, productId } = req.body;

    const cart = await getOrCreateCart(userId);

    const [[product]] = await pool.query(
      "SELECT stock FROM products WHERE id = ?",
      [productId]
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (product.stock <= 0) {
      return res.status(400).json({
        success: false,
        message: "Out of stock",
      });
    }

    const [existing] = await pool.query(
      "SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ?",
      [cart.id, productId]
    );

    if (existing.length > 0) {
      const newQty = existing[0].quantity + 1;

      if (newQty > product.stock) {
        return res.status(400).json({
          success: false,
          message: "Reached max stock",
        });
      }

      await pool.query(
        "UPDATE cart_items SET quantity = ? WHERE id = ?",
        [newQty, existing[0].id]
      );
    } else {
      await pool.query(
        "INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, 1)",
        [cart.id, productId]
      );
    }

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false });
  }
};

// UPDATE QUANTITY (WITH STOCK LIMIT)
const updateQuantity = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity } = req.body;

    const [[item]] = await pool.query(
      `
      SELECT ci.*, p.stock
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.id = ?
      `,
      [id]
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

    if (quantity > item.stock) {
      return res.status(400).json({
        success: false,
        message: "Exceeds stock",
      });
    }

    if (quantity <= 0) {
      await pool.query("DELETE FROM cart_items WHERE id = ?", [id]);
    } else {
      await pool.query(
        "UPDATE cart_items SET quantity = ? WHERE id = ?",
        [quantity, id]
      );
    }

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false });
  }
};

// REMOVE ITEM
const removeItem = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query("DELETE FROM cart_items WHERE id = ?", [id]);

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false });
  }
};

// CLEAR CART
const clearCart = async (req, res) => {
  try {
    const { userId } = req.params;

    const [cart] = await pool.query(
      "SELECT id FROM cart WHERE user_id = ?",
      [userId]
    );

    if (cart.length > 0) {
      await pool.query("DELETE FROM cart_items WHERE cart_id = ?", [
        cart[0].id,
      ]);
    }

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateQuantity,
  removeItem,
  clearCart,
};