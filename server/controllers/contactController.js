const { pool } = require("../config/db");
const nodemailer = require("nodemailer");

const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.com$/i;

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER?.trim(),
    pass: process.env.EMAIL_PASS?.trim(),
  },
});

const sendMessage = async (req, res) => {
  try {
    let { fullName, email, subject, message } = req.body;

    fullName = fullName?.trim();
    email = email?.trim().toLowerCase();
    subject = subject?.trim();
    message = message?.trim();

    if (!fullName || !email || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (!emailPattern.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email",
      });
    }

    if (fullName.length < 3) {
      return res.status(400).json({
        success: false,
        message: "Full name must be at least 3 characters",
      });
    }

    if (subject.length < 3) {
      return res.status(400).json({
        success: false,
        message: "Subject must be at least 3 characters",
      });
    }

    if (message.length < 10) {
      return res.status(400).json({
        success: false,
        message: "Message must be at least 10 characters",
      });
    }

    await pool.query(
      "INSERT INTO contact_messages (full_name, email, subject, message) VALUES (?, ?, ?, ?)",
      [fullName, email, subject, message]
    );

    await transporter.sendMail({
      from: `"Tech Store" <${process.env.EMAIL_USER?.trim()}>`,
      to: process.env.EMAIL_USER?.trim(),
      replyTo: email,
      subject: `New Message: ${subject}`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #111827;">
          <h3 style="color: #2563eb;">New Contact Message</h3>
          <p><strong>Name:</strong> ${fullName}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <div style="margin-top: 16px; padding: 14px; background: #f3f4f6; border-radius: 8px;">
            <p style="margin: 0;"><strong>Message:</strong></p>
            <p style="margin: 8px 0 0 0;">${message}</p>
          </div>
        </div>
      `,
    });

    await transporter.sendMail({
      from: `"Tech Store" <${process.env.EMAIL_USER?.trim()}>`,
      to: email,
      subject: "We received your message - Tech Store",
      html: `
        <div style="margin:0; padding:0; background:#f3f4f6; font-family:Arial, sans-serif;">
          <div style="max-width:600px; margin:40px auto; background:#ffffff; border-radius:12px; overflow:hidden; box-shadow:0 5px 20px rgba(0,0,0,0.1);">

            <div style="background:linear-gradient(135deg,#1e3a8a,#2563eb); padding:20px; text-align:center;">
              <h1 style="color:#ffffff; margin:0; font-size:22px;">Tech Store</h1>
              <p style="color:#dbeafe; margin:5px 0 0; font-size:13px;">Smart Shopping Experience</p>
            </div>

            <div style="padding:30px; color:#111827;">
              <h2 style="color:#2563eb; margin-top:0;">Hello ${fullName},</h2>

              <p style="font-size:15px;">
                Thank you for contacting us. Your message has been successfully received.
              </p>

              <p style="font-size:15px;">
                Our support team will review your request and respond as soon as possible.
              </p>

              <div style="margin:25px 0; padding:18px; background:#f9fafb; border-radius:10px; border-left:4px solid #2563eb;">
                <p style="margin:0; font-size:13px; color:#6b7280;">
                  <strong>Subject:</strong> ${subject}
                </p>
                <p style="margin:10px 0 0; font-size:14px;">${message}</p>
              </div>

              <p style="font-size:14px; color:#374151;">
                If your request is urgent, feel free to contact us again.
              </p>

              <p style="margin-top:25px; font-size:14px;">
                Best regards,<br>
                <strong>Tech Store Support Team</strong>
              </p>
            </div>

            <div style="background:#111827; color:#9ca3af; text-align:center; padding:15px; font-size:12px;">
              ©️ 2026 Tech Store — All rights reserved
            </div>

          </div>
        </div>
      `,
    });

    return res.json({
      success: true,
      message: "Message sent successfully",
    });
  } catch (err) {
    console.error("Contact send error:", err.message);

    return res.status(500).json({
      success: false,
      message: "Server error while sending contact message",
    });
  }
};

const getAllContactMessages = async (req, res) => {
  try {
    const [messages] = await pool.query(
      "SELECT * FROM contact_messages ORDER BY created_at DESC"
    );

    return res.json({
      success: true,
      messages,
    });
  } catch (err) {
    console.error("Fetch contact messages error:", err.message);

    return res.status(500).json({
      success: false,
      message: "Error fetching messages",
    });
  }
};

const deleteContactMessage = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query("DELETE FROM contact_messages WHERE id = ?", [id]);

    return res.json({
      success: true,
      message: "Deleted successfully",
    });
  } catch (err) {
    console.error("Delete contact message error:", err.message);

    return res.status(500).json({
      success: false,
      message: "Delete failed",
    });
  }
};

module.exports = {
  sendMessage,
  getAllContactMessages,
  deleteContactMessage,
};