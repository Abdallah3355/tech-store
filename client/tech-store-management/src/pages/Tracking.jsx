import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import DeliveryMap from "../components/DeliveryMap";

function Tracking() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const orderId = searchParams.get("orderId");
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");

  const [trackingData, setTrackingData] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getAuthHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  });

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "Delivered":
        return "bg-success";
      case "Out for Delivery":
        return "bg-primary";
      case "Shipped":
        return "bg-info text-dark";
      case "Preparing":
      case "Order Confirmed":
        return "bg-warning text-dark";
      case "Cancelled":
        return "bg-danger";
      default:
        return "bg-secondary";
    }
  };

  const getIcon = (status) => {
    switch (status) {
      case "Order Confirmed":
        return "✔";
      case "Preparing":
        return "📦";
      case "Shipped":
        return "🚚";
      case "Out for Delivery":
        return "🚛";
      case "Delivered":
        return "🏠";
      case "Cancelled":
        return "❌";
      default:
        return "•";
    }
  };

  useEffect(() => {
    let intervalId;

    const fetchTracking = async () => {
      if (!orderId) {
        setError("Please open tracking from your Profile page.");
        setLoading(false);
        return;
      }

      if (!user?.id || !token) {
        setError("You must be logged in.");
        setLoading(false);
        navigate("/login");
        return;
      }

      try {
        setError("");

        const [orderRes, trackingRes] = await Promise.all([
          fetch(`http://localhost:5000/api/orders/${orderId}`, {
            headers: getAuthHeaders(),
          }),
          fetch(`http://localhost:5000/api/tracking/${orderId}`, {
            headers: getAuthHeaders(),
          }),
        ]);

        const orderData = await orderRes.json();
        const trackingResponse = await trackingRes.json();

        if (!orderRes.ok) {
          setError(orderData.message || "Order not found");
          return;
        }

        if (!trackingRes.ok) {
          setError(trackingResponse.message || "Tracking not found");
          return;
        }

        const order = orderData.order;
        const trackingRows = trackingResponse.tracking || [];
        const latestStep =
          trackingRows.length > 0
            ? trackingRows[trackingRows.length - 1]
            : null;

        setTrackingData({
          orderId: `ORD-${order.id}`,
          customerName: order.full_name || "-",
          estimatedDelivery: order.estimated_delivery || "3-5 business days",
          currentLocation:
            latestStep?.location ||
            order.current_location ||
            "Zahle Distribution Center",
          status: order.status,
          courier: "Tech Express",
          trackingNumber: order.transaction_id || `TRK-${order.id}`,
          shippingAddress: order.shipping_address,
          cityName: order.city_name || "-",

          warehouseLat: 33.84675,
          warehouseLng: 35.90203,

          customerLat:
            order.destination_lat !== null &&
            order.destination_lat !== undefined
              ? Number(order.destination_lat)
              : null,

          customerLng:
            order.destination_lng !== null &&
            order.destination_lng !== undefined
              ? Number(order.destination_lng)
              : null,

          currentLat:
            latestStep?.lat !== null && latestStep?.lat !== undefined
              ? Number(latestStep.lat)
              : null,

          currentLng:
            latestStep?.lng !== null && latestStep?.lng !== undefined
              ? Number(latestStep.lng)
              : null,

          paymentMethod: order.payment_method || "-",
          paymentStatus: order.payment_status || "-",
        });

        setTimeline(trackingRows);
      } catch (err) {
        setError("Unable to connect to the server.");
      } finally {
        setLoading(false);
      }
    };

    setLoading(true);
    fetchTracking();
    intervalId = setInterval(fetchTracking, 5000);

    return () => clearInterval(intervalId);
  }, [orderId, user?.id, token, navigate]);

  const progressMap = {
    "Order Confirmed": 20,
    Preparing: 40,
    Shipped: 60,
    "Out for Delivery": 80,
    Delivered: 100,
    Cancelled: 100,
  };

  const progressValue = progressMap[trackingData?.status] || 0;

  return (
    <>
      <div className="container py-5 dark-page">
        <div className="text-center mb-5">
          <h2 className="fw-bold">Order Tracking</h2>
          <p className="dark-muted">
            Track your order safely from your account
          </p>
        </div>

        {loading ? (
          <div className="text-center py-5">Loading tracking...</div>
        ) : error ? (
          <div className="alert alert-warning text-center rounded-4">
            {error}
          </div>
        ) : !trackingData ? (
          <div className="alert alert-warning text-center rounded-4">
            Tracking data unavailable.
          </div>
        ) : (
          <div className="row g-4">
            <div className="col-lg-5">
              <div className="card shadow-sm rounded-4 mb-4 dark-card">
                <div className="card-body p-4">
                  <h4 className="fw-bold mb-3">Shipment Details</h4>

                  <p className="mb-2">
                    <strong>Order ID:</strong> {trackingData.orderId}
                  </p>

                  <p className="mb-3">
                    <span
                      className={`badge ${getStatusBadgeClass(
                        trackingData.status
                      )} fs-6 px-3 py-2`}
                    >
                      {trackingData.status}
                    </span>
                  </p>

                  <p>
                    <strong>Customer:</strong> {trackingData.customerName}
                  </p>
                  <p>
                    <strong>Courier:</strong> {trackingData.courier}
                  </p>
                  <p>
                    <strong>Tracking Number:</strong> {trackingData.trackingNumber}
                  </p>
                  <p>
                    <strong>Current Location:</strong> {trackingData.currentLocation}
                  </p>
                  <p>
                    <strong>Estimated Delivery:</strong> {trackingData.estimatedDelivery}
                  </p>
                  <p>
                    <strong>Payment:</strong> {trackingData.paymentMethod}
                  </p>
                  <p>
                    <strong>Payment Status:</strong> {trackingData.paymentStatus}
                  </p>
                  <p>
                    <strong>City:</strong> {trackingData.cityName}
                  </p>
                  <p className="mb-0">
                    <strong>Destination:</strong> {trackingData.shippingAddress || "-"}
                  </p>
                </div>
              </div>

              <div className="card shadow-sm rounded-4 mb-4 dark-card">
                <div className="card-body p-4">
                  <h4 className="fw-bold mb-2">📍 Order Location Map</h4>
                  <p className="dark-muted small mb-3">
                    See where your order is right now
                  </p>

                  <DeliveryMap
                    warehouseLat={trackingData.warehouseLat}
                    warehouseLng={trackingData.warehouseLng}
                    customerLat={trackingData.customerLat}
                    customerLng={trackingData.customerLng}
                    currentLat={trackingData.currentLat}
                    currentLng={trackingData.currentLng}
                    currentLocation={trackingData.currentLocation}
                    customerAddress={trackingData.shippingAddress}
                    orderStatus={trackingData.status}
                  />
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="card shadow-sm rounded-4 dark-card">
                <div className="card-body p-5">
                  <h4 className="fw-bold mb-4">Delivery Timeline</h4>

                  <div className="progress mb-5" style={{ height: "10px" }}>
                    <div
                      className={`progress-bar ${
                        trackingData.status === "Cancelled"
                          ? "bg-danger"
                          : "bg-success"
                      }`}
                      style={{
                        width: `${progressValue}%`,
                        transition: "0.5s",
                      }}
                    ></div>
                  </div>

                  {timeline.length === 0 ? (
                    <div className="dark-muted">No tracking updates found.</div>
                  ) : (
                    timeline.map((step, index) => {
                      const isLast = index === timeline.length - 1;

                      return (
                        <div
                          key={step.id || index}
                          className="d-flex mb-4 align-items-start"
                        >
                          <div className="me-3">
                            <div
                              className={`rounded-circle d-flex align-items-center justify-content-center ${
                                isLast ? "bg-primary" : "bg-success"
                              } text-white`}
                              style={{
                                width: "40px",
                                height: "40px",
                                fontSize: "18px",
                              }}
                            >
                              {getIcon(step.status)}
                            </div>

                            {index !== timeline.length - 1 && (
                              <div
                                style={{
                                  width: "2px",
                                  height: "40px",
                                  background: "#4b5563",
                                  margin: "0 auto",
                                }}
                              ></div>
                            )}
                          </div>

                          <div>
                            <h6 className="fw-bold mb-1">{step.status}</h6>
                            <p className="dark-muted mb-1">
                              {step.location || "Location not available"}
                            </p>
                            <small className="dark-muted">
                              {new Date(step.updated_at).toLocaleString()}
                            </small>

                            {isLast && (
                              <div className="mt-1">
                                <span className="badge bg-primary">
                                  Current Status
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </>
  );
}

export default Tracking;