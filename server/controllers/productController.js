const { pool } = require("../config/db");

const getAllProducts = async (req, res) => {
  try {
    const [products] = await pool.query(`
      SELECT 
        p.id,
        p.name,
        p.category,
        p.category_id,
        c.name AS category_name,
        c.description AS category_description,
        p.brand,
        p.price,
        p.image,
        p.description,
        p.storage,
        p.ram,
        p.stock,
        p.status,
        p.discount,
        p.is_featured,
        p.is_flash_deal,
        COALESCE(AVG(r.rating), 0) AS averageRating,
        COUNT(r.id) AS totalReviews
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN reviews r ON p.id = r.product_id
      GROUP BY
        p.id,
        p.name,
        p.category,
        p.category_id,
        c.name,
        c.description,
        p.brand,
        p.price,
        p.image,
        p.description,
        p.storage,
        p.ram,
        p.stock,
        p.status,
        p.discount,
        p.is_featured,
        p.is_flash_deal
      ORDER BY p.id DESC
    `);

    return res.status(200).json({
      success: true,
      products: products.map((product) => ({
        ...product,
        category: product.category_name || product.category,
        averageRating: Number(product.averageRating || 0),
        totalReviews: Number(product.totalReviews || 0),
      })),
    });
  } catch (error) {
    console.error("Get products error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const [products] = await pool.query(
      `
      SELECT 
        p.id,
        p.name,
        p.category,
        p.category_id,
        c.name AS category_name,
        c.description AS category_description,
        p.brand,
        p.price,
        p.image,
        p.description,
        p.storage,
        p.ram,
        p.stock,
        p.status,
        p.discount,
        p.is_featured,
        p.is_flash_deal,
        COALESCE(AVG(r.rating), 0) AS averageRating,
        COUNT(r.id) AS totalReviews
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN reviews r ON p.id = r.product_id
      WHERE p.id = ?
      GROUP BY
        p.id,
        p.name,
        p.category,
        p.category_id,
        c.name,
        c.description,
        p.brand,
        p.price,
        p.image,
        p.description,
        p.storage,
        p.ram,
        p.stock,
        p.status,
        p.discount,
        p.is_featured,
        p.is_flash_deal
      `,
      [id]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const product = {
      ...products[0],
      category: products[0].category_name || products[0].category,
      averageRating: Number(products[0].averageRating || 0),
      totalReviews: Number(products[0].totalReviews || 0),
    };

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Get product by id error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
    });
  }
};

const createProduct = async (req, res) => {
  try {
    const {
      name,
      category,
      brand,
      price,
      description,
      storage,
      ram,
      stock,
      status,
      discount,
      is_featured,
      is_flash_deal,
    } = req.body;

    if (
      !name ||
      !category ||
      !brand ||
      price === undefined ||
      stock === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, category, brand, price, and stock are required",
      });
    }

    const [categoryRows] = await pool.query(
      `SELECT id, name FROM categories WHERE name = ?`,
      [category]
    );

    let categoryId = null;
    let categoryName = category;

    if (categoryRows.length > 0) {
      categoryId = categoryRows[0].id;
      categoryName = categoryRows[0].name;
    }

    const imagePath = req.file
      ? `/uploads/products/${req.file.filename}`
      : "";

    const [result] = await pool.query(
      `
      INSERT INTO products
      (
        name,
        category,
        category_id,
        brand,
        price,
        image,
        description,
        storage,
        ram,
        stock,
        status,
        discount,
        is_featured,
        is_flash_deal
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        name,
        categoryName,
        categoryId,
        brand,
        Number(price),
        imagePath,
        description || "",
        storage || "",
        ram || "",
        Number(stock),
        status || "Active",
        Number(discount || 0),
        is_featured == "1" || is_featured === true ? 1 : 0,
        is_flash_deal == "1" || is_flash_deal === true ? 1 : 0,
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      productId: result.insertId,
    });
  } catch (error) {
    console.error("Create product error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create product",
    });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      name,
      category,
      brand,
      price,
      description,
      storage,
      ram,
      stock,
      status,
      discount,
      is_featured,
      is_flash_deal,
    } = req.body;

    const [existing] = await pool.query(
      `SELECT id, image FROM products WHERE id = ?`,
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const [categoryRows] = await pool.query(
      `SELECT id, name FROM categories WHERE name = ?`,
      [category]
    );

    let categoryId = null;
    let categoryName = category;

    if (categoryRows.length > 0) {
      categoryId = categoryRows[0].id;
      categoryName = categoryRows[0].name;
    }

    const imagePath = req.file
      ? `/uploads/products/${req.file.filename}`
      : existing[0].image;

    await pool.query(
      `
      UPDATE products
      SET
        name = ?,
        category = ?,
        category_id = ?,
        brand = ?,
        price = ?,
        image = ?,
        description = ?,
        storage = ?,
        ram = ?,
        stock = ?,
        status = ?,
        discount = ?,
        is_featured = ?,
        is_flash_deal = ?
      WHERE id = ?
      `,
      [
        name,
        categoryName,
        categoryId,
        brand,
        Number(price),
        imagePath,
        description || "",
        storage || "",
        ram || "",
        Number(stock),
        status || "Active",
        Number(discount || 0),
        is_featured == "1" || is_featured === true ? 1 : 0,
        is_flash_deal == "1" || is_flash_deal === true ? 1 : 0,
        id,
      ]
    );

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
    });
  } catch (error) {
    console.error("Update product error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.query(
      `SELECT id FROM products WHERE id = ?`,
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await pool.query(`DELETE FROM products WHERE id = ?`, [id]);

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete product error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to delete product",
    });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};