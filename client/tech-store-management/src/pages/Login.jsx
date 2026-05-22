import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "../assets/styles/auth.css";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.com$/i;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: name === "email" ? value.trimStart() : value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!email) {
      setError("Email is required.");
      toast.error("Email is required.");
      return;
    }

    if (!emailPattern.test(email)) {
      const msg =
        "Please enter a valid email address ending with .com, such as example@gmail.com.";
      setError(msg);
      toast.error(msg);
      return;
    }

    if (!password.trim()) {
      setError("Password is required.");
      toast.error("Password is required.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        const msg = data.message || "Login failed";
        setError(msg);
        toast.error(msg);
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.user.role);
      localStorage.setItem("user", JSON.stringify(data.user));

      toast.success("Logged in successfully");

      if (data.user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/home");
      }
    } catch (err) {
      setError("Unable to connect to the server.");
      toast.error("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-wrapper">
        <div className="row g-0 h-100">
          <div className="col-lg-6">
            <div className="auth-left">
              <div className="auth-brand-badge">T</div>

              <h1>Welcome to Tech Store</h1>

              <p>
                Discover the newest phones, laptops, PCs, and tablets in a
                modern online shopping experience designed for speed, simplicity,
                and style.
              </p>

              <ul className="auth-feature-list">
                <li>
                  <span>✓</span>
                  <span>Latest tech devices</span>
                </li>
                <li>
                  <span>✓</span>
                  <span>Real-time order tracking</span>
                </li>
                <li>
                  <span>✓</span>
                  <span>Fast and secure shopping</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="auth-right">
              <div className="auth-form-container">
                <h2 className="auth-title">Login</h2>

                <p className="auth-subtitle">
                  Enter your account details to continue.
                </p>

                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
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

                  <div className="mb-2">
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

                  <div className="text-end mb-3">
                    <Link to="/forgot-password" className="forgot-link">
                      Forgot Password?
                    </Link>
                  </div>

                  {error && (
                    <div className="alert alert-danger py-2">{error}</div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-primary w-100 auth-btn mt-2"
                    disabled={loading}
                  >
                    {loading ? "Logging in..." : "Login"}
                  </button>
                </form>

                <p className="text-center mt-4 mb-2 auth-link-text">
                  Don&apos;t have an account? <Link to="/register">Register</Link>
                </p>

                <p className="text-center auth-note mb-0">
                  Admin accounts must exist in the backend database.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;