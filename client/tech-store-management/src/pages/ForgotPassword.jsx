import React, { useState } from "react";
import { toast } from "react-toastify";
import "../assets/styles/auth.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/forgot-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Something went wrong");
        return;
      }

      toast.success("Reset password email sent successfully");
    } catch (error) {
      toast.error("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-wrapper">
        <div className="auth-right w-100">
          <div className="auth-form-container">

            <h2 className="auth-title">Forgot Password</h2>

            <p className="auth-subtitle">
              Enter your email address to reset your password.
            </p>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="auth-label">Email</label>

                <input
                  type="email"
                  className="form-control auth-input"
                  placeholder="example@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 auth-btn"
                disabled={loading}
              >
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            </form>

          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;