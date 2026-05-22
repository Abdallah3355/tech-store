const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const { pool } = require("../config/db");

const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.com$/i;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
const phonePattern = /^(03|70|71|76|78|79|81)[0-9]{6}$/;

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const generateTemporaryPassword = () => {
  return `Tech${Math.floor(1000 + Math.random() * 9000)}Store`;
};

const sendWelcomeEmail = async ({ fullName, email, phone, address }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return;

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Welcome to Tech Store",
    html: `
      <div style="margin:0; padding:0; background:#f3f4f6; font-family:Arial, sans-serif;">
        <div style="max-width:600px; margin:40px auto; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 5px 20px rgba(0,0,0,0.1);">
          <div style="background:linear-gradient(135deg,#1e3a8a,#2563eb); padding:20px; text-align:center;">
            <h1 style="color:#ffffff; margin:0; font-size:22px;">Tech Store</h1>
            <p style="color:#dbeafe; margin:5px 0 0; font-size:13px;">Welcome to your smart shopping experience</p>
          </div>

          <div style="padding:30px; color:#111827;">
            <h2 style="color:#2563eb; margin-top:0;">Hello ${fullName},</h2>
            <p style="font-size:15px;">Your account has been created successfully.</p>
            <p style="font-size:15px;">You can now explore products, add items to your cart, place orders, and track your deliveries through Tech Store.</p>

            <div style="margin:25px 0; padding:18px; background:#f9fafb; border-radius:10px; border-left:4px solid #2563eb;">
              <p style="margin:0; font-size:14px;"><strong>Email:</strong> ${email}</p>
              <p style="margin:8px 0 0; font-size:14px;"><strong>Phone:</strong> ${phone}</p>
              <p style="margin:8px 0 0; font-size:14px;"><strong>Address:</strong> ${address}</p>
            </div>

            <p style="font-size:14px; color:#374151;">Thank you for joining us. We hope you enjoy your experience with Tech Store.</p>
            <p style="margin-top:25px; font-size:14px;">Best regards,<br><strong>Tech Store Team</strong></p>
          </div>

          <div style="background:#111827; color:#9ca3af; text-align:center; padding:15px; font-size:12px;">
            ©️ 2026 Tech Store — All rights reserved
          </div>
        </div>
      </div>
    `,
  });
};

const sendVerificationEmail = async ({ fullName, email, code }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("Email service is not configured");
  }

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Your Tech Store Verification Code",
    html: `
      <div style="margin:0; padding:0; background:#f3f4f6; font-family:Arial, sans-serif;">
        <div style="max-width:600px; margin:40px auto; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 5px 20px rgba(0,0,0,0.1);">
          <div style="background:linear-gradient(135deg,#1e3a8a,#2563eb); padding:20px; text-align:center;">
            <h1 style="color:#ffffff; margin:0; font-size:22px;">Tech Store</h1>
            <p style="color:#dbeafe; margin:5px 0 0; font-size:13px;">Email Verification</p>
          </div>

          <div style="padding:30px; color:#111827;">
            <h2 style="color:#2563eb; margin-top:0;">Hello ${fullName},</h2>
            <p style="font-size:15px;">Thank you for registering. Please use the verification code below to complete your account creation.</p>

            <div style="margin:25px 0; text-align:center;">
              <div style="display:inline-block; padding:14px 28px; background:#eff6ff; border:2px dashed #2563eb; border-radius:12px; font-size:28px; font-weight:bold; letter-spacing:6px; color:#1e3a8a;">
                ${code}
              </div>
            </div>

            <p style="font-size:14px; color:#374151;">This code will expire in 10 minutes.</p>
            <p style="margin-top:25px; font-size:14px;">Best regards,<br><strong>Tech Store Team</strong></p>
          </div>

          <div style="background:#111827; color:#9ca3af; text-align:center; padding:15px; font-size:12px;">
            ©️ 2026 Tech Store — All rights reserved
          </div>
        </div>
      </div>
    `,
  });
};

const sendForgotPasswordEmail = async ({ fullName, email, temporaryPassword }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("Email service is not configured");
  }

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Tech Store Password Reset",
    html: `
      <div style="margin:0; padding:0; background:#f3f4f6; font-family:Arial, sans-serif;">
        <div style="max-width:600px; margin:40px auto; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 5px 20px rgba(0,0,0,0.1);">
          <div style="background:linear-gradient(135deg,#1e3a8a,#2563eb); padding:20px; text-align:center;">
            <h1 style="color:#ffffff; margin:0; font-size:22px;">Tech Store</h1>
            <p style="color:#dbeafe; margin:5px 0 0; font-size:13px;">Password Reset</p>
          </div>

          <div style="padding:30px; color:#111827;">
            <h2 style="color:#2563eb; margin-top:0;">Hello ${fullName},</h2>

            <p style="font-size:15px;">We received a request to reset your password.</p>

            <p style="font-size:15px;">Use this temporary password to login:</p>

            <div style="margin:25px 0; text-align:center;">
              <div style="display:inline-block; padding:14px 28px; background:#eff6ff; border:2px dashed #2563eb; border-radius:12px; font-size:24px; font-weight:bold; letter-spacing:2px; color:#1e3a8a;">
                ${temporaryPassword}
              </div>
            </div>

            <p style="font-size:14px; color:#374151;">
              After logging in, please change your password from your profile for better security.
            </p>

            <p style="margin-top:25px; font-size:14px;">
              Best regards,<br>
              <strong>Tech Store Team</strong>
            </p>
          </div>

          <div style="background:#111827; color:#9ca3af; text-align:center; padding:15px; font-size:12px;">
            ©️ 2026 Tech Store — All rights reserved
          </div>
        </div>
      </div>
    `,
  });
};

const sendVerificationCode = async (req, res) => {
  try {
    let { fullName, email, password, phone, address } = req.body;

    fullName = fullName?.trim();
    email = email?.trim().toLowerCase();
    password = password?.trim();
    phone = phone?.trim();
    address = address?.trim();

    if (!fullName || !email || !password || !phone || !address) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (fullName.length < 3) {
      return res.status(400).json({
        success: false,
        message: "Full name must be at least 3 characters",
      });
    }

    if (!emailPattern.test(email)) {
      return res.status(400).json({
        success: false,
        message:
          "Please enter a valid email address ending with .com, such as example@gmail.com.",
      });
    }

    if (!phonePattern.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Phone must be Lebanese number like 03123456 or 71123456.",
      });
    }

    if (address.length < 3) {
      return res.status(400).json({
        success: false,
        message: "Address must be at least 3 characters",
      });
    }

    if (!passwordPattern.test(password)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must be at least 8 characters and include uppercase, lowercase, and a number",
      });
    }

    const [existingUsers] = await pool.query(
      "SELECT id FROM users WHERE LOWER(email) = ?",
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const verificationCode = String(
      Math.floor(100000 + Math.random() * 900000)
    );
    const hashedPassword = await bcrypt.hash(password, 10);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await pool.query("DELETE FROM pending_registrations WHERE LOWER(email) = ?", [
      email,
    ]);

    await pool.query(
      `
      INSERT INTO pending_registrations
      (full_name, email, password, phone, address, verification_code, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      `,
      [
        fullName,
        email,
        hashedPassword,
        phone,
        address,
        verificationCode,
        expiresAt,
      ]
    );

    await sendVerificationEmail({
      fullName,
      email,
      code: verificationCode,
    });

    return res.status(200).json({
      success: true,
      message: "Verification code sent successfully",
      email,
    });
  } catch (error) {
    console.error("Send verification code error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to send verification code",
    });
  }
};

const verifyCodeAndRegister = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    let { email, code } = req.body;

    email = email?.trim().toLowerCase();
    code = code?.trim();

    if (!email || !code) {
      return res.status(400).json({
        success: false,
        message: "Email and verification code are required",
      });
    }

    const [pendingRows] = await connection.query(
      `
      SELECT *
      FROM pending_registrations
      WHERE LOWER(email) = ?
      LIMIT 1
      `,
      [email]
    );

    if (pendingRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No pending registration found for this email",
      });
    }

    const pending = pendingRows[0];

    if (new Date(pending.expires_at) < new Date()) {
      await connection.query(
        "DELETE FROM pending_registrations WHERE LOWER(email) = ?",
        [email]
      );

      return res.status(400).json({
        success: false,
        message: "Verification code has expired. Please request a new one.",
      });
    }

    if (String(pending.verification_code) !== String(code)) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification code",
      });
    }

    const [existingUsers] = await connection.query(
      "SELECT id FROM users WHERE LOWER(email) = ?",
      [email]
    );

    if (existingUsers.length > 0) {
      await connection.query(
        "DELETE FROM pending_registrations WHERE LOWER(email) = ?",
        [email]
      );

      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    await connection.beginTransaction();

    const [result] = await connection.query(
      `
      INSERT INTO users (full_name, email, password, phone, address, role)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        pending.full_name,
        pending.email,
        pending.password,
        pending.phone,
        pending.address,
        "customer",
      ]
    );

    await connection.query(
      "DELETE FROM pending_registrations WHERE LOWER(email) = ?",
      [email]
    );

    await connection.commit();

    const token = jwt.sign(
      {
        id: result.insertId,
        email: pending.email,
        role: "customer",
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    try {
      await sendWelcomeEmail({
        fullName: pending.full_name,
        email: pending.email,
        phone: pending.phone,
        address: pending.address,
      });
    } catch (mailError) {
      console.error("Welcome email error:", mailError.message);
    }

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: {
        id: result.insertId,
        fullName: pending.full_name,
        email: pending.email,
        phone: pending.phone,
        address: pending.address,
        role: "customer",
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error("Verify code and register error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error during verification",
    });
  } finally {
    connection.release();
  }
};

const resendVerificationCode = async (req, res) => {
  try {
    let { email } = req.body;
    email = email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const [pendingRows] = await pool.query(
      `
      SELECT *
      FROM pending_registrations
      WHERE LOWER(email) = ?
      LIMIT 1
      `,
      [email]
    );

    if (pendingRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No pending registration found for this email",
      });
    }

    const pending = pendingRows[0];
    const newCode = String(Math.floor(100000 + Math.random() * 900000));
    const newExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await pool.query(
      `
      UPDATE pending_registrations
      SET verification_code = ?, expires_at = ?
      WHERE LOWER(email) = ?
      `,
      [newCode, newExpiresAt, email]
    );

    await sendVerificationEmail({
      fullName: pending.full_name,
      email,
      code: newCode,
    });

    return res.status(200).json({
      success: true,
      message: "Verification code resent successfully",
    });
  } catch (error) {
    console.error("Resend verification code error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to resend verification code",
    });
  }
};

const login = async (req, res) => {
  try {
    let { email, password } = req.body;

    email = email?.trim().toLowerCase();
    password = password?.trim();

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    if (!emailPattern.test(email)) {
      return res.status(400).json({
        success: false,
        message:
          "Please enter a valid email address ending with .com, such as example@gmail.com.",
      });
    }

    const [users] = await pool.query(
      `
      SELECT id, full_name, email, password, phone, address, role
      FROM users
      WHERE LOWER(email) = ?
      `,
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const user = users[0];

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    let { email } = req.body;

    email = email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    if (!emailPattern.test(email)) {
      return res.status(400).json({
        success: false,
        message:
          "Please enter a valid email address ending with .com, such as example@gmail.com.",
      });
    }

    const [users] = await pool.query(
      `
      SELECT id, full_name, email
      FROM users
      WHERE LOWER(email) = ?
      LIMIT 1
      `,
      [email]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No account found with this email",
      });
    }

    const user = users[0];

    const temporaryPassword = generateTemporaryPassword();
    const hashedTemporaryPassword = await bcrypt.hash(temporaryPassword, 10);

    await pool.query(
      `
      UPDATE users
      SET password = ?
      WHERE id = ?
      `,
      [hashedTemporaryPassword, user.id]
    );

    await sendForgotPasswordEmail({
      fullName: user.full_name,
      email: user.email,
      temporaryPassword,
    });

    return res.status(200).json({
      success: true,
      message: "A temporary password has been sent to your email",
    });
  } catch (error) {
    console.error("Forgot password error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to reset password",
    });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (req.user.id != id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    let { fullName, phone, address } = req.body;

    fullName = fullName?.trim();
    phone = phone?.trim();
    address = address?.trim();

    if (!fullName || !phone || !address) {
      return res.status(400).json({
        success: false,
        message: "Full name, phone, and address are required",
      });
    }

    if (fullName.length < 3) {
      return res.status(400).json({
        success: false,
        message: "Full name must be at least 3 characters",
      });
    }

    if (!phonePattern.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Phone must be Lebanese number like 03123456 or 71123456.",
      });
    }

    if (address.length < 5) {
      return res.status(400).json({
        success: false,
        message: "Address must be at least 5 characters",
      });
    }

    const [existing] = await pool.query(
      `SELECT id, email, role FROM users WHERE id = ?`,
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
      SET full_name = ?, phone = ?, address = ?
      WHERE id = ?
      `,
      [fullName, phone, address, id]
    );

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: Number(id),
        fullName,
        email: existing[0].email,
        phone,
        address,
        role: existing[0].role,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to update profile",
    });
  }
};

module.exports = {
  sendVerificationCode,
  verifyCodeAndRegister,
  resendVerificationCode,
  login,
  forgotPassword,
  updateProfile,
};