import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");

  const statuses = [
    "All",
    "Preparing",
    "Shipped",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
  ];

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setMessage("");
      setMessageType("");

      const response = await fetch("http://localhost:5000/api/orders", {
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        const msg = data.message || "Failed to fetch orders";
        setMessage(msg);
        setMessageType("danger");
        toast.error(msg);
        return;
      }

      setOrders(data.orders || []);
    } catch (error) {
      const msg = "Unable to connect to the server.";
      setMessage(msg);
      setMessageType("danger");
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        String(order.id).toLowerCase().includes(searchTerm.toLowerCase()) ||
        (order.full_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (order.email || "").toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        selectedStatus === "All" || order.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchTerm, selectedStatus]);

  const handleStatusChange = async (id, newStatus) => {
    const currentOrder = orders.find((order) => order.id === id);

    if (!currentOrder) return;

    if (currentOrder.status === "Cancelled") {
      toast.error("Cancelled orders cannot be updated.");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/orders/${id}/status`,
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const msg = data.message || "Failed to update status";
        setMessage(msg);
        setMessageType("danger");
        toast.error(msg);
        return;
      }

      setOrders((prev) =>
        prev.map((order) =>
          order.id === id ? { ...order, status: newStatus } : order
        )
      );

      setMessage("Order status updated successfully.");
      setMessageType("success");
      toast.success("Order status updated successfully.");
    } catch (error) {
      const msg = "Unable to connect to the server.";
      setMessage(msg);
      setMessageType("danger");
      toast.error(msg);
    }
  };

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

  const totalOrders = orders.length;
  const preparingCount = orders.filter((o) => o.status === "Preparing").length;
  const inDeliveryCount = orders.filter(
    (o) => o.status === "Shipped" || o.status === "Out for Delivery"
  ).length;
  const deliveredCount = orders.filter((o) => o.status === "Delivered").length;

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="container py-5 dark-page">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fw-bold mb-1">Manage Orders</h2>
          <p className="dark-muted mb-0">
            Review customer orders and update their fulfillment status.
          </p>
        </div>
      </div>

      {message && (
        <div className={`alert alert-${messageType} py-2`}>
          {message}
        </div>
      )}

      <div className="row g-4 mb-4">
        <div className="col-md-3">
          <div className="card shadow-sm rounded-4 h-100 dark-card admin-hover-card">
            <div className="card-body p-4">
              <p className="dark-muted small mb-2">Total Orders</p>
              <h3 className="fw-bold mb-0">{totalOrders}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm rounded-4 h-100 dark-card admin-hover-card">
            <div className="card-body p-4">
              <p className="dark-muted small mb-2">Preparing</p>
              <h3 className="fw-bold mb-0">{preparingCount}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm rounded-4 h-100 dark-card admin-hover-card">
            <div className="card-body p-4">
              <p className="dark-muted small mb-2">In Delivery</p>
              <h3 className="fw-bold mb-0">{inDeliveryCount}</h3>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="card shadow-sm rounded-4 h-100 dark-card admin-hover-card">
            <div className="card-body p-4">
              <p className="dark-muted small mb-2">Delivered</p>
              <h3 className="fw-bold mb-0">{deliveredCount}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm rounded-4 dark-card admin-hover-card">
        <div className="card-body p-4 p-md-5">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
            <h4 className="fw-bold mb-0">Order List</h4>

            <div className="d-flex gap-2 w-100 w-md-auto">
              <input
                type="text"
                className="form-control dark-input"
                placeholder="Search by order, customer, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              <select
                className="form-select dark-select"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                style={{ maxWidth: "220px" }}
              >
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-4">Loading orders...</div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle dark-table admin-table-row-hover">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Location</th>
                    <th>Estimated Delivery</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th className="text-end">Update</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrders.length > 0 ? (
                    filteredOrders.map((order) => {
                      const isCancelled = order.status === "Cancelled";

                      return (
                        <tr key={order.id}>
                          <td data-label="Order ID" className="fw-semibold">
                            ORD-{order.id}
                          </td>
                          <td data-label="Customer">
                            <div>{order.full_name}</div>
                            <small className="dark-muted">{order.email}</small>
                          </td>
                          <td data-label="Total">
                            ${Number(order.total_amount).toFixed(2)}
                          </td>
                          <td data-label="Payment">
                            {order.payment_method || "-"}
                          </td>
                          <td data-label="Location">
                            {order.current_location || "-"}
                          </td>
                          <td data-label="Estimated Delivery">
                            {order.estimated_delivery || "-"}
                          </td>
                          <td data-label="Date">
                            {formatDate(order.created_at)}
                          </td>
                          <td data-label="Status">
                            <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                              {order.status}
                            </span>
                          </td>
                          <td data-label="Update" className="text-end">
                            <select
                              className="form-select form-select-sm dark-select admin-action-btn"
                              value={order.status}
                              disabled={isCancelled}
                              onChange={(e) =>
                                handleStatusChange(order.id, e.target.value)
                              }
                              style={{ maxWidth: "180px", marginLeft: "auto" }}
                            >
                              {statuses
                                .filter((status) => status !== "All")
                                .map((status) => (
                                  <option key={status} value={status}>
                                    {status}
                                  </option>
                                ))}
                            </select>

                            {isCancelled && (
                              <small className="d-block text-danger mt-1">
                                Locked
                              </small>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="9" className="text-center dark-muted py-4">
                        No orders found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ManageOrders;