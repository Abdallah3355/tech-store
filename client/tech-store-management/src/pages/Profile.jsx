import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import { toast } from "react-toastify";

function Profile() {
  const navigate = useNavigate();
  const storedUser = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");

  const [userData, setUserData] = useState({
    fullName: storedUser?.fullName || storedUser?.full_name || "",
    email: storedUser?.email || "",
    phone: storedUser?.phone || "",
    address: storedUser?.address || "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [profileMessageType, setProfileMessageType] = useState("");
  const [saving, setSaving] = useState(false);
  const [cancellingOrderId, setCancellingOrderId] = useState(null);

  const [reviewedProducts, setReviewedProducts] = useState({});

  const [activeReviewProduct, setActiveReviewProduct] = useState(null);
  const [activeReviewProductName, setActiveReviewProductName] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  });

  useEffect(() => {
    if (!storedUser?.id) {
      setLoadingOrders(false);
      setOrdersError("You must be logged in to view your profile.");
      return;
    }

    const fetchOrdersAndReviews = async () => {
      try {
        setLoadingOrders(true);
        setOrdersError("");

        const response = await fetch(
          `http://localhost:5000/api/orders/user/${storedUser.id}`,
          {
            headers: getAuthHeaders(),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          setOrdersError(data.message || "Failed to load orders");
          return;
        }

        const orders = data.orders || [];
        setRecentOrders(orders);

        // ✅ Get all unique delivered product IDs
        const deliveredItems = orders
          .filter((order) => order.status === "Delivered")
          .flatMap((order) => order.items || []);

        const uniqueProductIds = [
          ...new Set(deliveredItems.map((item) => item.product_id)),
        ];

        if (uniqueProductIds.length === 0) {
          setReviewedProducts({});
          return;
        }

        // ✅ Check review status from database, not localStorage
        const reviewChecks = await Promise.all(
          uniqueProductIds.map(async (productId) => {
            try {
              const res = await fetch(
                `http://localhost:5000/api/reviews/product/${productId}`
              );
              const reviewData = await res.json();

              if (!res.ok || !reviewData.success) {
                return { productId, reviewed: false };
              }

              const alreadyReviewed = (reviewData.reviews || []).some(
                (review) => Number(review.user_id) === Number(storedUser.id)
              );

              return {
                productId,
                reviewed: alreadyReviewed,
              };
            } catch {
              return { productId, reviewed: false };
            }
          })
        );

        const reviewedMap = {};
        reviewChecks.forEach((item) => {
          reviewedMap[item.productId] = item.reviewed;
        });

        setReviewedProducts(reviewedMap);
      } catch (error) {
        setOrdersError("Unable to connect to the server.");
      } finally {
        setLoadingOrders(false);
      }
    };

    fetchOrdersAndReviews();
  }, [storedUser?.id, token]);

  const totalOrders = recentOrders.length;

  const ordersInProgress = useMemo(() => {
    return recentOrders.filter(
      (order) =>
        order.status === "Preparing" ||
        order.status === "Shipped" ||
        order.status === "Out for Delivery"
    ).length;
  }, [recentOrders]);

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "Delivered":
        return "bg-success";
      case "Out for Delivery":
        return "bg-primary";
      case "Shipped":
        return "bg-info text-dark";
      case "Preparing":
        return "bg-warning text-dark";
      case "Cancelled":
        return "bg-danger";
      case "Order Confirmed":
        return "bg-secondary";
      default:
        return "bg-secondary";
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setProfileMessage("");
    setProfileMessageType("");
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!storedUser?.id) {
      setProfileMessage("You must be logged in.");
      setProfileMessageType("danger");
      return;
    }

    if (!token) {
      setProfileMessage("Please login again.");
      setProfileMessageType("danger");
      navigate("/login");
      return;
    }

    if (!userData.fullName || !userData.phone || !userData.address) {
      setProfileMessage("Please fill in all required fields.");
      setProfileMessageType("danger");
      return;
    }

    try {
      setSaving(true);
      setProfileMessage("");
      setProfileMessageType("");

      const response = await fetch(
        `http://localhost:5000/api/auth/profile/${storedUser.id}`,
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            fullName: userData.fullName,
            phone: userData.phone,
            address: userData.address,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setProfileMessage(data.message || "Failed to update profile");
        setProfileMessageType("danger");
        return;
      }

      const updatedUser = {
        ...storedUser,
        fullName: data.user?.fullName || userData.fullName,
        full_name: data.user?.fullName || userData.fullName,
        phone: data.user?.phone || userData.phone,
        address: data.user?.address || userData.address,
      };

      localStorage.setItem("user", JSON.stringify(updatedUser));

      setProfileMessage("Profile updated successfully.");
      setProfileMessageType("success");
      setIsEditing(false);
    } catch (error) {
      setProfileMessage("Unable to connect to the server.");
      setProfileMessageType("danger");
    } finally {
      setSaving(false);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!storedUser?.id || cancellingOrderId === orderId) return;

    if (!token) {
      toast.error("Please login again");
      navigate("/login");
      return;
    }

    try {
      setCancellingOrderId(orderId);
      toast.info("Cancelling order...");

      const response = await fetch(
        `http://localhost:5000/api/orders/${orderId}/cancel`,
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            userId: storedUser.id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Failed to cancel order");
        return;
      }

      setRecentOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? {
                ...order,
                status: "Cancelled",
                current_location: "Cancelled by customer",
                estimated_delivery: "-",
              }
            : order
        )
      );

      toast.success("Order cancelled successfully");
    } catch (error) {
      toast.error("Unable to connect to the server.");
    } finally {
      setCancellingOrderId(null);
    }
  };

  const handleOpenReview = (productId, productName) => {
    setActiveReviewProduct(productId);
    setActiveReviewProductName(productName || "Product");
    setRating(5);
    setHoverRating(0);
    setComment("");
  };

  const handleSubmitReview = async () => {
    if (!storedUser?.id || !activeReviewProduct) return;

    if (!token) {
      toast.error("Please login again");
      navigate("/login");
      return;
    }

    try {
      setSubmittingReview(true);

      const response = await fetch(
        `http://localhost:5000/api/reviews/product/${activeReviewProduct}`,
        {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            userId: storedUser.id,
            rating: Number(rating),
            comment,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.message || "Failed to submit review");
        return;
      }

      toast.success("Review submitted successfully");

      setReviewedProducts((prev) => ({
        ...prev,
        [activeReviewProduct]: true,
      }));

      setActiveReviewProduct(null);
      setActiveReviewProductName("");
      setRating(5);
      setHoverRating(0);
      setComment("");
    } catch (error) {
      toast.error("Server error");
    } finally {
      setSubmittingReview(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <>
      <div className="container py-5 dark-page">
        <div className="card shadow-sm rounded-4 mb-4 overflow-hidden dark-card">
          <div
            className="p-4 p-md-5 text-white"
            style={{ background: "linear-gradient(135deg, #1e3a8a, #0d6efd)" }}
          >
            <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-4">
              <div className="d-flex align-items-center gap-3">
                <div
                  className="rounded-circle bg-white text-primary fw-bold d-flex align-items-center justify-content-center"
                  style={{ width: "72px", height: "72px", fontSize: "1.5rem" }}
                >
                  {userData.fullName ? userData.fullName.charAt(0).toUpperCase() : "U"}
                </div>

                <div>
                  <h2 className="fw-bold mb-1">{userData.fullName || "User"}</h2>
                  <p className="mb-0 text-light">Customer Account</p>
                </div>
              </div>

              <div className="text-md-end">
                <p className="mb-1">
                  <strong>Email:</strong> {userData.email || "-"}
                </p>
                <p className="mb-0">
                  <strong>Phone:</strong> {userData.phone || "-"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-md-4">
            <div className="card shadow-sm rounded-4 h-100 dark-card">
              <div className="card-body p-4">
                <p className="dark-muted small mb-2">Total Orders</p>
                <h3 className="fw-bold mb-0">{totalOrders}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card shadow-sm rounded-4 h-100 dark-card">
              <div className="card-body p-4">
                <p className="dark-muted small mb-2">Orders in Progress</p>
                <h3 className="fw-bold mb-0">{ordersInProgress}</h3>
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card shadow-sm rounded-4 h-100 dark-card">
              <div className="card-body p-4">
                <p className="dark-muted small mb-2">Saved Address</p>
                <h6 className="fw-bold mb-0">{userData.address || "-"}</h6>
              </div>
            </div>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-lg-5">
            <div className="card shadow-sm rounded-4 mb-4 dark-card">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h4 className="fw-bold mb-0">Account Information</h4>

                  {!isEditing ? (
                    <button
                      className="btn dark-btn-outline btn-sm"
                      onClick={() => setIsEditing(true)}
                    >
                      Edit
                    </button>
                  ) : null}
                </div>

                {profileMessage && (
                  <div className={`alert alert-${profileMessageType} py-2`}>
                    {profileMessage}
                  </div>
                )}

                <form onSubmit={handleSave}>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Full Name</label>
                    <input
                      type="text"
                      className="form-control dark-input"
                      name="fullName"
                      value={userData.fullName}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Email</label>
                    <input
                      type="email"
                      className="form-control dark-input"
                      name="email"
                      value={userData.email}
                      disabled
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Phone</label>
                    <input
                      type="text"
                      className="form-control dark-input"
                      name="phone"
                      value={userData.phone}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Address</label>
                    <textarea
                      className="form-control dark-textarea"
                      rows="3"
                      name="address"
                      value={userData.address}
                      onChange={handleChange}
                      disabled={!isEditing}
                    ></textarea>
                  </div>

                  {isEditing && (
                    <div className="d-flex gap-2">
                      <button
                        type="submit"
                        className="btn dark-btn-primary"
                        disabled={saving}
                      >
                        {saving ? "Saving..." : "Save Changes"}
                      </button>
                      <button
                        type="button"
                        className="btn dark-btn-outline"
                        onClick={() => {
                          setIsEditing(false);
                          setUserData({
                            fullName:
                              storedUser?.fullName || storedUser?.full_name || "",
                            email: storedUser?.email || "",
                            phone: storedUser?.phone || "",
                            address: storedUser?.address || "",
                          });
                          setProfileMessage("");
                          setProfileMessageType("");
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </form>
              </div>
            </div>

            <div className="card shadow-sm rounded-4 dark-card">
              <div className="card-body p-4">
                <h4 className="fw-bold mb-3">Quick Actions</h4>

                <div className="d-grid gap-2">
                  <Link to="/cart" className="btn dark-btn-outline">
                    View Cart
                  </Link>

                  <Link to="/products" className="btn dark-btn-outline">
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="card shadow-sm rounded-4 dark-card">
              <div className="card-body p-4 p-md-5">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <h4 className="fw-bold mb-0">Recent Orders</h4>
                  <span className="dark-muted small">Latest purchases</span>
                </div>

                {loadingOrders ? (
                  <div className="text-center py-4">Loading orders...</div>
                ) : ordersError ? (
                  <div className="alert alert-danger py-2">{ordersError}</div>
                ) : recentOrders.length === 0 ? (
                  <div className="alert alert-warning py-2">
                    No orders found yet.
                  </div>
                ) : (
                  <div className="list-group list-group-flush">
                    {recentOrders.map((order) => {
                      const isCancelled = order.status === "Cancelled";
                      const canCancel =
                        order.status === "Order Confirmed" ||
                        order.status === "Preparing";

                      return (
                        <div
                          key={order.id}
                          className="list-group-item px-0 py-3 border-bottom dark-card"
                          style={{ borderColor: "#374151" }}
                        >
                          <div className="d-flex flex-column gap-3">
                            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                              <div>
                                <h6 className="fw-bold mb-1">Order #{order.id}</h6>
                                <p className="dark-muted mb-1 small">
                                  Date: {formatDate(order.created_at)}
                                </p>
                                <p className="dark-muted mb-0 small">
                                  Payment: {order.payment_method || "-"}
                                </p>
                              </div>

                              <div className="text-md-end">
                                <p className="fw-semibold mb-2">
                                  ${Number(order.total_amount).toFixed(2)}
                                </p>
                                <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                                  {order.status}
                                </span>
                              </div>
                            </div>

                            <div className="row g-3">
                              <div className="col-md-6">
                                <small className="dark-muted d-block">Current Location</small>
                                <span>{order.current_location || "-"}</span>
                              </div>
                              <div className="col-md-6">
                                <small className="dark-muted d-block">Estimated Delivery</small>
                                <span>{order.estimated_delivery || "-"}</span>
                              </div>
                            </div>

                            <div className="text-end d-flex gap-2 justify-content-end">
                              {isCancelled ? (
                                <button
                                  className="btn btn-sm btn-secondary"
                                  disabled
                                >
                                  Cancelled
                                </button>
                              ) : (
                                <>
                                  <button
                                    className="btn btn-sm dark-btn-outline"
                                    onClick={() => navigate(`/tracking?orderId=${order.id}`)}
                                  >
                                    Track
                                  </button>

                                  {canCancel && (
                                    <button
                                      className="btn btn-sm btn-danger"
                                      disabled={cancellingOrderId === order.id}
                                      onClick={() => handleCancelOrder(order.id)}
                                    >
                                      {cancellingOrderId === order.id
                                        ? "Cancelling..."
                                        : "Cancel Order"}
                                    </button>
                                  )}
                                </>
                              )}
                            </div>

                            {order.status === "Delivered" && order.items?.length > 0 && (
                              <div
                                className="mt-3 p-3 rounded-3 border"
                                style={{ borderColor: "#374151" }}
                              >
                                <h6 className="fw-bold mb-3">We’d love your feedback</h6>

                                {order.items.map((item, index) => {
                                  const reviewed = reviewedProducts[item.product_id];

                                  return (
                                    <div
                                      key={`${order.id}-${item.product_id}-${index}`}
                                      className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3"
                                    >
                                      <div>
                                        <div className="fw-semibold">{item.product_name}</div>
                                        <small className="dark-muted">
                                          Quantity: {item.quantity}
                                        </small>
                                      </div>

                                      <div>
                                        {reviewed ? (
                                          <span className="badge bg-success">
                                            ✓ Review Submitted
                                          </span>
                                        ) : (
                                          <button
                                            className="btn btn-sm btn-warning"
                                            onClick={() =>
                                              handleOpenReview(
                                                item.product_id,
                                                item.product_name
                                              )
                                            }
                                          >
                                            ⭐ Leave Review
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-4 text-end">
                  <button className="btn dark-btn-primary" disabled>
                    View All Orders
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {activeReviewProduct && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
          style={{ background: "rgba(0,0,0,0.6)", zIndex: 9999 }}
        >
          <div
            className="dark-card p-4 rounded-4"
            style={{ width: "100%", maxWidth: "450px" }}
          >
            <h5 className="fw-bold mb-3">Leave Review</h5>
            <p className="dark-muted mb-3">{activeReviewProductName}</p>

            <div className="mb-3">
              <label className="form-label fw-semibold">Rating</label>
              <div style={{ fontSize: "1.8rem", cursor: "pointer" }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    style={{
                      color:
                        star <= (hoverRating || rating) ? "#facc15" : "#374151",
                      transition: "0.2s",
                    }}
                  >
                    ★
                  </span>
                ))}
              </div>
              <small className="dark-muted">
                {rating} Star{rating > 1 && "s"}
              </small>
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">Comment</label>
              <textarea
                className="form-control dark-textarea"
                rows="4"
                placeholder="Write your feedback..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>

            <div className="d-flex justify-content-end gap-2">
              <button
                className="btn dark-btn-outline"
                onClick={() => {
                  setActiveReviewProduct(null);
                  setActiveReviewProductName("");
                  setHoverRating(0);
                }}
              >
                Cancel
              </button>

              <button
                className="btn dark-btn-primary"
                onClick={handleSubmitReview}
                disabled={submittingReview}
              >
                {submittingReview ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
}

export default Profile;