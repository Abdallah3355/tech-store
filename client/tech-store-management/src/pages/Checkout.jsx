import React, { useMemo, useState } from "react";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

function Checkout() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");

  const lebaneseCities = [
    "Beirut",
    "Zahle",
    "Tripoli",
    "Tyre",
    "Baalbek",
    "Sidon",
    "Jounieh",
    "Chtaura",
    "Byblos",
    "Nabatieh",
    "Aley",
    "Batroun",
    "Bint Jbeil",
    "Halba",
    "Hermel",
  ];

  const [formData, setFormData] = useState({
    fullName: user?.full_name || user?.fullName || "",
    email: user?.email || "",
    phone: user?.phone || "",
    city: user?.address || "",
    address: "",
    paymentMethod: "Cash on Delivery",
    cardName: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const cleanCardNumber = useMemo(
    () => formData.cardNumber.replace(/\s/g, ""),
    [formData.cardNumber]
  );

  const cardBrand = useMemo(() => {
    if (/^4/.test(cleanCardNumber)) return "Visa";
    if (/^5[1-5]/.test(cleanCardNumber)) return "Mastercard";
    if (/^3[47]/.test(cleanCardNumber)) return "American Express";
    if (/^6/.test(cleanCardNumber)) return "Discover";
    return "Card";
  }, [cleanCardNumber]);

  const previewName = formData.cardName || "CARD HOLDER";
  const previewExpiry = formData.expiry || "MM/YY";

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setError("");
  };

  const validateCard = () => {
    if (formData.paymentMethod !== "Credit Card") return "";

    if (!formData.cardName.trim()) {
      return "Card holder name is required";
    }

    if (!/^\d{12,19}$/.test(cleanCardNumber)) {
      return "Invalid card number";
    }

    if (!/^\d{2}\/\d{2}$/.test(formData.expiry)) {
      return "Expiry must be MM/YY";
    }

    if (!/^\d{3,4}$/.test(formData.cvv)) {
      return "Invalid CVV";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.fullName ||
      !formData.email ||
      !formData.city ||
      !formData.address
    ) {
      const msg = "Please fill all required fields";
      setError(msg);
      toast.error(msg);
      return;
    }

    if (!user?.id) {
      const msg = "You must be logged in";
      setError(msg);
      toast.error(msg);
      return;
    }

    if (!token) {
      const msg = "Please login first";
      setError(msg);
      toast.error(msg);
      navigate("/login");
      return;
    }

    if (!cartItems || cartItems.length === 0) {
      const msg = "Your cart is empty";
      setError(msg);
      toast.error(msg);
      return;
    }

    if (formData.paymentMethod === "Credit Card") {
      const cardError = validateCard();
      if (cardError) {
        setError(cardError);
        toast.error(cardError);
        return;
      }
    }

    try {
      setLoading(true);
      setError("");

      const res = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId: user.id,
          cityName: formData.city,
          shippingAddress: formData.address,
          cartItems,
          totalAmount: cartTotal,
          paymentMethod: formData.paymentMethod,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        const msg = data.message || "Failed to create order";
        setError(msg);
        toast.error(msg);
        return;
      }

      toast.success("Order placed successfully");
      clearCart();
      navigate(`/tracking?orderId=${data.orderId}`);
    } catch (err) {
      const msg = "Server error";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5 dark-page">
      <div className="mb-4">
        <h2 className="fw-bold">Checkout</h2>
        <p className="dark-muted mb-0">
          Complete your order with a professional payment experience.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <form
            onSubmit={handleSubmit}
            className="card p-4 shadow-sm rounded-4 dark-card"
          >
            <h5 className="fw-bold mb-3">Shipping Information</h5>

            <input
              className="form-control dark-input mb-2"
              placeholder="Full Name"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
            />

            <input
              className="form-control dark-input mb-2"
              placeholder="Email"
              name="email"
              value={formData.email}
              onChange={handleChange}
            />

            <input
              className="form-control dark-input mb-2"
              placeholder="Phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
            />

            <select
              className="form-select dark-select mb-2"
              name="city"
              value={formData.city}
              onChange={handleChange}
            >
              <option value="">Select City</option>
              {lebaneseCities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>

            <textarea
              className="form-control dark-textarea mb-4"
              placeholder="Detailed Address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows="3"
            />

            <h5 className="fw-bold mb-3">Payment Method</h5>

            <div className="row g-3 mb-3">
              <div className="col-md-6">
                <div
                  className={`card p-3 h-100 dark-card ${
                    formData.paymentMethod === "Cash on Delivery"
                      ? "border-primary shadow-sm"
                      : ""
                  }`}
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      paymentMethod: "Cash on Delivery",
                    }))
                  }
                  style={{ cursor: "pointer" }}
                >
                  <div className="fw-bold mb-1">💵 Cash on Delivery</div>
                  <small className="dark-muted">
                    Pay when your order arrives.
                  </small>
                </div>
              </div>

              <div className="col-md-6">
                <div
                  className={`card p-3 h-100 dark-card ${
                    formData.paymentMethod === "Credit Card"
                      ? "border-primary shadow-sm"
                      : ""
                  }`}
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      paymentMethod: "Credit Card",
                    }))
                  }
                  style={{ cursor: "pointer" }}
                >
                  <div className="fw-bold mb-1">💳 Credit Card</div>
                  <small className="dark-muted">
                    Demo mode with valid card format.
                  </small>
                </div>
              </div>
            </div>

            {formData.paymentMethod === "Credit Card" && (
              <>
                <div
                  className="rounded-4 p-4 mb-3 text-white"
                  style={{
                    background:
                      "linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%)",
                    minHeight: "210px",
                  }}
                >
                  <div className="d-flex justify-content-between align-items-start mb-4">
                    <div className="fw-semibold">Tech Store Pay</div>
                    <div className="fw-bold">{cardBrand}</div>
                  </div>

                  <div
                    className="mb-4"
                    style={{
                      fontSize: "1.25rem",
                      letterSpacing: "2px",
                      fontWeight: 600,
                    }}
                  >
                    {formData.cardNumber || "•••• •••• •••• ••••"}
                  </div>

                  <div className="d-flex justify-content-between align-items-end">
                    <div>
                      <small className="d-block opacity-75">Card Holder</small>
                      <div className="fw-semibold text-uppercase">
                        {previewName}
                      </div>
                    </div>

                    <div>
                      <small className="d-block opacity-75">Expires</small>
                      <div className="fw-semibold">{previewExpiry}</div>
                    </div>
                  </div>
                </div>

                <div className="rounded-4 p-3 mb-3 dark-card-2">
                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Card Holder Name
                    </label>
                    <input
                      className="form-control dark-input"
                      placeholder="John Doe"
                      name="cardName"
                      value={formData.cardName}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">
                      Card Number
                    </label>
                    <input
                      className="form-control dark-input"
                      placeholder="1234 5678 9012 3456"
                      value={formData.cardNumber}
                      onChange={(e) => {
                        let value = e.target.value.replace(/\D/g, "");
                        value = value.replace(/(.{4})/g, "$1 ").trim();

                        setFormData((prev) => ({
                          ...prev,
                          cardNumber: value,
                        }));
                        setError("");
                      }}
                      maxLength={23}
                    />
                  </div>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Expiry</label>
                      <input
                        className="form-control dark-input"
                        placeholder="MM/YY"
                        value={formData.expiry}
                        onChange={(e) => {
                          let value = e.target.value.replace(/\D/g, "");
                          if (value.length >= 3) {
                            value = value.slice(0, 2) + "/" + value.slice(2, 4);
                          }

                          setFormData((prev) => ({
                            ...prev,
                            expiry: value,
                          }));
                          setError("");
                        }}
                        maxLength={5}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">CVV</label>
                      <input
                        className="form-control dark-input"
                        placeholder="123"
                        value={formData.cvv}
                        onChange={(e) => {
                          let value = e.target.value.replace(/\D/g, "");
                          setFormData((prev) => ({
                            ...prev,
                            cvv: value,
                          }));
                          setError("");
                        }}
                        maxLength={4}
                      />
                    </div>
                  </div>

                  <small className="dark-muted d-block mt-3">
                    Demo mode: any valid card format works.
                    <br />
                    Example: 4242 4242 4242 4242
                  </small>
                </div>
              </>
            )}

            {error && <div className="alert alert-danger mt-2">{error}</div>}

            <button className="btn dark-btn-primary mt-3" disabled={loading}>
              {loading
                ? "Processing..."
                : formData.paymentMethod === "Credit Card"
                ? `Pay $${Number(cartTotal || 0).toFixed(2)}`
                : `Place Order $${Number(cartTotal || 0).toFixed(2)}`}
            </button>
          </form>
        </div>

        <div className="col-lg-5">
          <div className="card shadow-sm rounded-4 p-4 dark-card">
            <h5 className="fw-bold mb-3">Order Summary</h5>

            {cartItems.length === 0 ? (
              <div className="dark-muted">Your cart is empty.</div>
            ) : (
              <>
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="d-flex justify-content-between mb-2"
                  >
                    <span>
                      {item.name} × {item.quantity}
                    </span>
                    <span>
                      ${(Number(item.price) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}

                <hr style={{ borderColor: "#374151" }} />

                <div className="d-flex justify-content-between fw-bold">
                  <span>Total</span>
                  <span>${Number(cartTotal || 0).toFixed(2)}</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Checkout;