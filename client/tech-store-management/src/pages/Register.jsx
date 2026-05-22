import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "../assets/styles/auth.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    password: "",
    confirmPassword: "",
  });

  const [verificationCode, setVerificationCode] = useState("");
  const [isCodeSent, setIsCodeSent] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.com$/i;
  const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  const phonePattern = /^(03|70|71|76|78|79|81)[0-9]{6}$/;

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone") {
      const onlyNumbers = value.replace(/\D/g, "").slice(0, 8);

      setFormData((prev) => ({
        ...prev,
        phone: onlyNumbers,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: name === "email" ? value.trimStart() : value,
      }));
    }

    setError("");
    setSuccess("");
  };

  const validateForm = () => {
    const fullName = formData.fullName.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();
    const address = formData.address.trim();
    const password = formData.password;
    const confirmPassword = formData.confirmPassword;

    if (!fullName) {
      setError("Full name is required.");
      toast.error("Full name is required.");
      return false;
    }

    if (fullName.length < 3) {
      setError("Full name must be at least 3 characters.");
      toast.error("Full name must be at least 3 characters.");
      return false;
    }

    if (!email) {
      setError("Email is required.");
      toast.error("Email is required.");
      return false;
    }

    if (!emailPattern.test(email)) {
      setError("Please enter a valid email address ending with .com.");
      toast.error("Please enter a valid email address ending with .com.");
      return false;
    }

    if (!phonePattern.test(phone)) {
      setError("Phone must be Lebanese number like 03123456 or 71123456.");
      toast.error("Enter a valid Lebanese phone number.");
      return false;
    }

    if (!address) {
      setError("Address is required.");
      toast.error("Address is required.");
      return false;
    }

    if (address.length < 3) {
      setError("Address must be at least 3 characters.");
      toast.error("Address must be at least 3 characters.");
      return false;
    }

    if (!passwordPattern.test(password)) {
      const msg =
        "Password must be at least 8 characters and include uppercase, lowercase, and a number.";
      setError(msg);
      toast.error(msg);
      return false;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      toast.error("Passwords do not match.");
      return false;
    }

    return true;
  };

  const handleSendCode = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      const response = await fetch("http://localhost:5000/api/auth/send-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          phone: formData.phone.trim(),
          address: formData.address.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const msg = data.message || "Failed to send verification code";
        setError(msg);
        toast.error(msg);
        return;
      }

      setIsCodeSent(true);
      setSuccess("Verification code sent to your email successfully.");
      toast.success("Verification code sent to your email");
    } catch (err) {
      setError("Unable to connect to the server.");
      toast.error("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();

    if (!verificationCode.trim()) {
      setError("Please enter the verification code.");
      toast.error("Please enter the verification code.");
      return;
    }

    try {
      setVerifying(true);
      setError("");
      setSuccess("");

      const response = await fetch("http://localhost:5000/api/auth/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email.trim().toLowerCase(),
          code: verificationCode.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const msg = data.message || "Verification failed";
        setError(msg);
        toast.error(msg);
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.user.role);
      localStorage.setItem("user", JSON.stringify(data.user));

      toast.success("Account created successfully");

      setTimeout(() => {
        navigate("/home");
      }, 1200);
    } catch (err) {
      setError("Unable to connect to the server.");
      toast.error("Unable to connect to the server.");
    } finally {
      setVerifying(false);
    }
  };

  const handleResendCode = async () => {
    try {
      setResending(true);
      setError("");
      setSuccess("");

      const response = await fetch("http://localhost:5000/api/auth/resend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email.trim().toLowerCase(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const msg = data.message || "Failed to resend verification code";
        setError(msg);
        toast.error(msg);
        return;
      }

      setSuccess("Verification code resent successfully.");
      toast.success("Verification code resent successfully");
    } catch (err) {
      setError("Unable to connect to the server.");
      toast.error("Unable to connect to the server.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-wrapper">
        <div className="row g-0 h-100">
          <div className="col-lg-6">
            <div className="auth-left">
              <div className="auth-brand-badge">T</div>

              <h1>Create your account</h1>

              <p>
                Register to explore the latest tech products, manage your cart,
                and track your orders in one modern digital store.
              </p>

              <ul className="auth-feature-list">
                <li><span>✓</span><span>Secure registration</span></li>
                <li><span>✓</span><span>Email verification protection</span></li>
                <li><span>✓</span><span>Shop premium tech easily</span></li>
              </ul>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="auth-right">
              <div className="auth-form-container">
                <h2 className="auth-title">
                  {isCodeSent ? "Verify Your Email" : "Register"}
                </h2>

                <p className="auth-subtitle">
                  {isCodeSent
                    ? "Enter the verification code sent to your email."
                    : "Create your customer account to continue."}
                </p>

                <form onSubmit={isCodeSent ? handleVerifyAndRegister : handleSendCode}>
                  {!isCodeSent && (
                    <>
                      <div className="mb-3">
                        <label className="auth-label">Full Name</label>
                        <input
                          type="text"
                          className="form-control auth-input"
                          name="fullName"
                          placeholder="Enter your full name"
                          value={formData.fullName}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="row">
                        <div className="col-md-6 mb-3">
                          <label className="auth-label">Email</label>
                          <input
                            type="email"
                            className="form-control auth-input"
                            name="email"
                            placeholder="example@gmail.com"
                            value={formData.email}
                            onChange={handleChange}
                            required
                          />
                        </div>

                        <div className="col-md-6 mb-3">
                          <label className="auth-label">Phone</label>
                          <input
                            type="tel"
                            className="form-control auth-input"
                            name="phone"
                            placeholder="03123456"
                            value={formData.phone}
                            onChange={handleChange}
                            maxLength="8"
                            required
                          />
                        </div>
                      </div>

                      <div className="mb-3">
                        <label className="auth-label">Address</label>
                        <textarea
                          className="form-control auth-textarea"
                          name="address"
                          rows="3"
                          placeholder="Enter your address"
                          value={formData.address}
                          onChange={handleChange}
                          required
                        ></textarea>
                      </div>

                      <div className="mb-3">
                        <label className="auth-label">Password</label>
                        <div className="password-wrap">
                          <input
                            type={showPassword ? "text" : "password"}
                            className="form-control auth-input pe-5"
                            name="password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                          />
                          <button
                            type="button"
                            className="password-toggle-btn"
                            onClick={() => setShowPassword((prev) => !prev)}
                          >
                            {showPassword ? "Hide" : "Show"}
                          </button>
                        </div>
                      </div>

                      <div className="mb-3">
                        <label className="auth-label">Confirm Password</label>
                        <div className="password-wrap">
                          <input
                            type={showConfirmPassword ? "text" : "password"}
                            className="form-control auth-input pe-5"
                            name="confirmPassword"
                            placeholder="Confirm your password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                          />
                          <button
                            type="button"
                            className="password-toggle-btn"
                            onClick={() => setShowConfirmPassword((prev) => !prev)}
                          >
                            {showConfirmPassword ? "Hide" : "Show"}
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  {isCodeSent && (
                    <>
                      <div className="mb-3">
                        <label className="auth-label">Verification Code</label>
                        <input
                          type="text"
                          className="form-control auth-input"
                          placeholder="Enter 6-digit code"
                          value={verificationCode}
                          onChange={(e) => {
                            setVerificationCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                            setError("");
                            setSuccess("");
                          }}
                          maxLength="6"
                          required
                        />
                      </div>

                      <button
                        type="button"
                        className="btn btn-link p-0 mb-3"
                        onClick={handleResendCode}
                        disabled={resending}
                      >
                        {resending ? "Resending..." : "Resend Code"}
                      </button>
                    </>
                  )}

                  {error && <div className="alert alert-danger py-2">{error}</div>}
                  {success && <div className="alert alert-success py-2">{success}</div>}

                  <button
                    type="submit"
                    className="btn btn-primary w-100 auth-btn mt-2"
                    disabled={loading || verifying}
                  >
                    {!isCodeSent
                      ? loading
                        ? "Sending Code..."
                        : "Send Verification Code"
                      : verifying
                      ? "Verifying..."
                      : "Verify & Create Account"}
                  </button>
                </form>

                <p className="text-center mt-4 mb-0 auth-link-text">
                  Already have an account? <Link to="/login">Login</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;