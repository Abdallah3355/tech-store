const { pool } = require("../config/db");

const normalizeMessage = (message = "") => {
  return message.toLowerCase().trim();
};

const getCategoryFromMessage = (message) => {
  if (
    message.includes("phone") ||
    message.includes("iphone") ||
    message.includes("samsung") ||
    message.includes("mobile")
  ) {
    return "Phones";
  }

  if (
    message.includes("laptop") ||
    message.includes("macbook") ||
    message.includes("notebook")
  ) {
    return "Laptops";
  }

  if (
    message.includes("pc") ||
    message.includes("desktop") ||
    message.includes("computer")
  ) {
    return "PCs";
  }

  if (
    message.includes("tablet") ||
    message.includes("ipad") ||
    message.includes("tab")
  ) {
    return "Tablets";
  }

  return null;
};

const extractOrderId = (message) => {
  const match = message.match(/\border\s*(?:id)?\s*(\d+)\b/);
  return match ? Number(match[1]) : null;
};

const formatProductsReply = (products, title) => {
  if (!products.length) {
    return `Sorry, I could not find any ${title.toLowerCase()} right now.`;
  }

  const lines = products.map((product, index) => {
    const stockText =
      Number(product.stock) > 0
        ? `${product.stock} available`
        : "Out of stock";

    return (
      `${index + 1}. ${product.name}\n` +
      `   Brand: ${product.brand || "-"} | Category: ${product.category || "-"}\n` +
      `   Price: $${Number(product.price).toFixed(2)} | Stock: ${stockText}`
    );
  });

  return `${title}:\n${lines.join("\n\n")}`;
};

const formatDetailedProductReply = (product) => {
  return (
    `Product found:\n` +
    `Name: ${product.name}\n` +
    `Brand: ${product.brand || "-"}\n` +
    `Category: ${product.category || "-"}\n` +
    `Price: $${Number(product.price || 0).toFixed(2)}\n` +
    `Stock: ${
      Number(product.stock) > 0
        ? `${product.stock} available`
        : "Out of stock"
    }\n` +
    `RAM: ${product.ram || "-"}\n` +
    `Storage: ${product.storage || "-"}\n` +
    `Status: ${product.status || "-"}`
  );
};

const handleChatbotMessage = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        reply: "Please type a message first.",
      });
    }

    const text = normalizeMessage(message);

    // 1. Greeting
    if (
      text.includes("hello") ||
      text.includes("hi") ||
      text.includes("hey") ||
      text === "yo"
    ) {
      return res.json({
        success: true,
        reply:
          "Hello 👋 Welcome to Tech Store. I can help you with products, categories, deals, cart, checkout, login, and tracking.",
      });
    }

    // 2. Thanks
    if (
      text.includes("thank you") ||
      text.includes("thanks") ||
      text.includes("thx")
    ) {
      return res.json({
        success: true,
        reply:
          "You’re welcome 😊 Let me know if you need help with anything else.",
      });
    }

    // 3. Flash deals
    if (
      text.includes("flash deal") ||
      text.includes("deal") ||
      text.includes("discount")
    ) {
      const [products] = await pool.query(
        `
        SELECT id, name, brand, category, price, stock, discount
        FROM products
        WHERE is_flash_deal = 1
        ORDER BY created_at DESC
        LIMIT 5
        `
      );

      return res.json({
        success: true,
        reply: formatProductsReply(products, "Current Flash Deals"),
      });
    }

    // 4. Featured products
    if (text.includes("featured")) {
      const [products] = await pool.query(
        `
        SELECT id, name, brand, category, price, stock
        FROM products
        WHERE is_featured = 1
        ORDER BY created_at DESC
        LIMIT 5
        `
      );

      return res.json({
        success: true,
        reply: formatProductsReply(products, "Featured Products"),
      });
    }

    // 5. All products
    if (
      text.includes("all products") ||
      text.includes("show products") ||
      text.includes("show me products") ||
      text.includes("available products")
    ) {
      const [products] = await pool.query(
        `
        SELECT id, name, brand, category, price, stock
        FROM products
        ORDER BY created_at DESC
        LIMIT 8
        `
      );

      return res.json({
        success: true,
        reply: formatProductsReply(products, "Available Products"),
      });
    }

    // 6. Specific product name / model search
    if (
      text.includes("do you have") ||
      text.includes("show") ||
      text.includes("price of") ||
      text.includes("tell me about") ||
      text.includes("is ") ||
      text.includes("find")
    ) {
      const skipKeywords = [
        "show me phones",
        "show me laptops",
        "show me pcs",
        "show me tablets",
        "show products",
        "show flash deals",
        "show featured products",
      ];

      const shouldSkipSpecificSearch = skipKeywords.some((keyword) =>
        text.includes(keyword)
      );

      if (!shouldSkipSpecificSearch) {
        const cleanedText = text
          .replace("do you have", "")
          .replace("show me", "")
          .replace("show", "")
          .replace("price of", "")
          .replace("tell me about", "")
          .replace("find", "")
          .replace("is", "")
          .replace("in stock", "")
          .trim();

        if (cleanedText.length >= 2) {
          const [products] = await pool.query(
            `
            SELECT id, name, brand, category, price, stock, ram, storage, status
            FROM products
            WHERE LOWER(name) LIKE ? OR LOWER(brand) LIKE ?
            ORDER BY created_at DESC
            LIMIT 5
            `,
            [`%${cleanedText}%`, `%${cleanedText}%`]
          );

          if (products.length === 1) {
            return res.json({
              success: true,
              reply: formatDetailedProductReply(products[0]),
            });
          }

          if (products.length > 1) {
            return res.json({
              success: true,
              reply: formatProductsReply(
                products,
                `Results for "${cleanedText}"`
              ),
            });
          }
        }
      }
    }

    // 7. Category search
    const category = getCategoryFromMessage(text);

    if (category) {
      const [products] = await pool.query(
        `
        SELECT id, name, brand, category, price, stock
        FROM products
        WHERE category = ?
        ORDER BY created_at DESC
        LIMIT 5
        `,
        [category]
      );

      return res.json({
        success: true,
        reply: formatProductsReply(products, `${category} Available`),
      });
    }

    // 8. Category list
    if (
      text.includes("category") ||
      text.includes("categories") ||
      text.includes("what do you sell")
    ) {
      return res.json({
        success: true,
        reply:
          "Our main categories are Phones, Laptops, PCs, and Tablets.",
      });
    }

    // 9. Cheap / budget
    if (
      text.includes("cheap") ||
      text.includes("budget") ||
      text.includes("lowest price") ||
      text.includes("affordable")
    ) {
      const [products] = await pool.query(
        `
        SELECT id, name, brand, category, price, stock
        FROM products
        ORDER BY price ASC
        LIMIT 5
        `
      );

      return res.json({
        success: true,
        reply: formatProductsReply(products, "Budget-Friendly Products"),
      });
    }

    // 10. Premium / best
    if (
      text.includes("premium") ||
      text.includes("best") ||
      text.includes("expensive") ||
      text.includes("high end")
    ) {
      const [products] = await pool.query(
        `
        SELECT id, name, brand, category, price, stock
        FROM products
        ORDER BY price DESC
        LIMIT 5
        `
      );

      return res.json({
        success: true,
        reply: formatProductsReply(products, "Premium Products"),
      });
    }

    // 11. In stock
    if (
      text.includes("in stock") ||
      text.includes("available stock") ||
      text.includes("available now")
    ) {
      const [products] = await pool.query(
        `
        SELECT id, name, brand, category, price, stock
        FROM products
        WHERE stock > 0
        ORDER BY created_at DESC
        LIMIT 5
        `
      );

      return res.json({
        success: true,
        reply: formatProductsReply(products, "Products In Stock"),
      });
    }

    // 12. Out of stock
    if (text.includes("out of stock")) {
      const [products] = await pool.query(
        `
        SELECT id, name, brand, category, price, stock
        FROM products
        WHERE stock <= 0
        ORDER BY created_at DESC
        LIMIT 5
        `
      );

      if (!products.length) {
        return res.json({
          success: true,
          reply: "Good news 😊 Most products are currently in stock.",
        });
      }

      return res.json({
        success: true,
        reply: formatProductsReply(products, "Currently Out of Stock"),
      });
    }

    // 13. Cart help
    if (text.includes("cart")) {
      return res.json({
        success: true,
        reply:
          "You can add products to your cart, update quantity, remove items, and proceed to checkout from the Cart page.",
      });
    }

    // 14. Checkout help
    if (
      text.includes("checkout") ||
      text.includes("place order") ||
      text.includes("buy")
    ) {
      return res.json({
        success: true,
        reply:
          "To place an order, add products to your cart, open the Cart page, then continue to Checkout and fill in your shipping details.",
      });
    }

    // 15. Payment help
    if (
      text.includes("payment") ||
      text.includes("pay") ||
      text.includes("cash on delivery") ||
      text.includes("credit card")
    ) {
      return res.json({
        success: true,
        reply:
          "The store supports the payment methods available on the Checkout page, including Cash on Delivery and the configured card payment flow.",
      });
    }

    // 16. Delivery help
    if (
      text.includes("delivery") ||
      text.includes("shipping") ||
      text.includes("how long")
    ) {
      return res.json({
        success: true,
        reply:
          "Delivery updates appear on the Tracking page after you place an order. Estimated delivery time depends on the order status and destination.",
      });
    }

    // 17. Generic tracking help
    if (
      text.includes("track") ||
      text.includes("tracking") ||
      text.includes("order status") ||
      text.includes("where is my order")
    ) {
      const orderIdFromTrackingHelp = extractOrderId(text);

      if (!orderIdFromTrackingHelp) {
        return res.json({
          success: true,
          reply:
            "You can track your order from the Tracking page. You can also ask me like this: track order 5",
        });
      }
    }

    // 18. Login help
    if (text.includes("login") || text.includes("log in")) {
      return res.json({
        success: true,
        reply:
          "To log in, open the Login page, enter your email and password, then press Login.",
      });
    }

    // 19. Register help
    if (
      text.includes("register") ||
      text.includes("sign up") ||
      text.includes("signup") ||
      text.includes("create account")
    ) {
      return res.json({
        success: true,
        reply:
          "To create an account, open the Register page, fill in your details, and submit the form.",
      });
    }

    // 20. Profile help
    if (
      text.includes("profile") ||
      text.includes("account") ||
      text.includes("my account")
    ) {
      return res.json({
        success: true,
        reply:
          "From your Profile page, you can view your information, update personal details, and access your orders.",
      });
    }

    // 21. Admin help
    if (text.includes("admin")) {
      return res.json({
        success: true,
        reply:
          "Admins can manage products, orders, users, reviews, and tracking from the admin dashboard.",
      });
    }

    // 22. Brand-specific search
    if (
      text.includes("apple") ||
      text.includes("samsung") ||
      text.includes("lenovo") ||
      text.includes("asus") ||
      text.includes("hp") ||
      text.includes("dell") ||
      text.includes("xiaomi") ||
      text.includes("alienware") ||
      text.includes("thinkpad")
    ) {
      const brandMap = [
        "Apple",
        "Samsung",
        "Lenovo",
        "Asus",
        "HP",
        "Dell",
        "Xiaomi",
        "Alienware",
        "ThinkPad",
      ];

      const matchedBrand = brandMap.find((brand) =>
        text.includes(brand.toLowerCase())
      );

      if (matchedBrand) {
        const [products] = await pool.query(
          `
          SELECT id, name, brand, category, price, stock
          FROM products
          WHERE LOWER(brand) LIKE ?
          ORDER BY created_at DESC
          LIMIT 5
          `,
          [`%${matchedBrand.toLowerCase()}%`]
        );

        if (products.length > 0) {
          return res.json({
            success: true,
            reply: formatProductsReply(products, `${matchedBrand} Products`),
          });
        }
      }
    }

    // 23. Track order by ID
    const orderId = extractOrderId(text);

    if (
      orderId &&
      (text.includes("track") ||
        text.includes("where is") ||
        text.includes("status") ||
        text.includes("order"))
    ) {
      const [orders] = await pool.query(
        `
        SELECT
          o.id,
          o.status,
          o.current_location,
          o.estimated_delivery,
          o.payment_status,
          o.payment_method,
          o.shipping_address
        FROM orders o
        WHERE o.id = ?
        LIMIT 1
        `,
        [orderId]
      );

      if (!orders.length) {
        return res.json({
          success: true,
          reply: `Sorry, I could not find order ${orderId}. Please check the order number and try again.`,
        });
      }

      const order = orders[0];

      return res.json({
        success: true,
        reply:
          `Order ${order.id} details:\n` +
          `Status: ${order.status || "-"}\n` +
          `Current Location: ${order.current_location || "-"}\n` +
          `Estimated Delivery: ${order.estimated_delivery || "-"}\n` +
          `Payment Method: ${order.payment_method || "-"}\n` +
          `Payment Status: ${order.payment_status || "-"}\n` +
          `Shipping Address: ${order.shipping_address || "-"}`,
      });
    }

    // Default fallback
    return res.json({
      success: true,
      reply:
        "I can help with products, brands, flash deals, featured items, stock, cart, checkout, login, register, and tracking. Try asking: 'show me laptops', 'price of macbook', 'do you have iphone', or 'track order 5'.",
    });
  } catch (error) {
    console.error("Chatbot error:", error.message);
    return res.status(500).json({
      success: false,
      reply: "Sorry, the chatbot is unavailable right now.",
    });
  }
};

module.exports = {
  handleChatbotMessage,
};