const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  sendVerificationCode,
  verifyCodeAndRegister,
  resendVerificationCode,
  login,
  updateProfile,
  forgotPassword,
} = require("../controllers/authController");

// ================= AUTH =================

// Send verification code
router.post("/send-code", sendVerificationCode);

// Verify code + create account
router.post("/verify", verifyCodeAndRegister);

// Resend verification code
router.post("/resend", resendVerificationCode);

// Login
router.post("/login", login);

// Forgot password
router.post("/forgot-password", forgotPassword);

// Update profile
router.put("/profile/:id", authMiddleware, updateProfile);

module.exports = router;