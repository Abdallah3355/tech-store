import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

function ManageTracking() {
  const [trackingOrders, setTrackingOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [editingOrder, setEditingOrder] = useState(null);

  const lebaneseCities = [
    { name: "Zahle", lat: 33.8467, lng: 35.9020 },
    { name: "Beirut", lat: 33.8938, lng: 35.5018 },
    { name: "Tripoli", lat: 34.4367, lng: 35.8497 },
    { name: "Tyre", lat: 33.2704, lng: 35.2038 },
    { name: "Baalbek", lat: 34.0058, lng: 36.2181 },
    { name: "Sidon", lat: 33.5575, lng: 35.3715 },
    { name: "Jounieh", lat: 33.9808, lng: 35.6178 },
    { name: "Chtaura", lat: 33.82, lng: 35.85 },
    { name: "Byblos", lat: 34.123, lng: 35.6519 },
    { name: "Nabatieh", lat: 33.3789, lng: 35.4839 },
    { name: "Aley", lat: 33.8078, lng: 35.5961 },
    { name: "Batroun", lat: 34.2553, lng: 35.6581 },
    { name: "Bint Jbeil", lat: 33.1194, lng: 35.4331 },
    { name: "Halba", lat: 34.5449, lng: 36.0797 },
    { name: "Hermel", lat: 34.395, lng: 36.3847 },
  ];

  const [formData, setFormData] = useState({
    status: "Shipped",
    city: "",
    location: "",
    lat: "",
    lng: "",
  });

  const statuses = [
    "All",
    "Order Confirmed",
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

  const fetchTrackingOrders = async () => {
    try {
      setLoading(true);
      setMessage("");
      setMessageType("");

      const response = await fetch("http://localhost:5000/api/orders", {
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        const msg = data.message || "Failed to fetch tracking orders";
        setMessage(msg);
        setMessageType("danger");
        toast.error(msg);
        return;
      }

      setTrackingOrders(data.orders || []);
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
    fetchTrackingOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    return trackingOrders.filter((order) => {
      const matchesSearch =
        String(order.id).toLowerCase().includes(searchTerm.toLowerCase()) ||
        (order.full_name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (order.email || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (order.city_name || "").toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        selectedStatus === "All" || order.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [trackingOrders, searchTerm, selectedStatus]);

  const handleEdit = (order) => {
    const matchedCity = lebaneseCities.find(
      (city) =>
        city.name.toLowerCase() === String(order.city_name || "").toLowerCase()
    );

    setEditingOrder(order);
    setFormData({
      status: order.status || "Shipped",
      city: order.city_name || matchedCity?.name || "",
      location: order.city_name || order.current_location || "",
      lat:
        order.destination_lat !== null &&
        order.destination_lat !== undefined
          ? String(order.destination_lat)
          : matchedCity
          ? String(matchedCity.lat)
          : "",
      lng:
        order.destination_lng !== null &&
        order.destination_lng !== undefined
          ? String(order.destination_lng)
          : matchedCity
          ? String(matchedCity.lng)
          : "",
    });

    setMessage("");
    setMessageType("");
  };

  const handleCityChange = (e) => {
    const selectedCityName = e.target.value;
    const selectedCity = lebaneseCities.find(
      (city) => city.name === selectedCityName
    );

    if (!selectedCity) {
      setFormData((prev) => ({
        ...prev,
        city: "",
        location: "",
        lat: "",
        lng: "",
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      city: selectedCity.name,
      location: selectedCity.name,
      lat: String(selectedCity.lat),
      lng: String(selectedCity.lng),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!editingOrder) return;

    if (!formData.location.trim()) {
      const msg = "Location is required.";
      setMessage(msg);
      setMessageType("danger");
      toast.error(msg);
      return;
    }

    if (
      formData.status === "Out for Delivery" &&
      (formData.lat === "" || formData.lng === "")
    ) {
      const msg = "Latitude and longitude are required for Out for Delivery.";
      setMessage(msg);
      setMessageType("danger");
      toast.error(msg);
      return;
    }

    try {
      const userId = editingOrder.user_id;

      const res1 = await fetch(
        `http://localhost:5000/api/tracking/${editingOrder.id}`,
        {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            status: formData.status,
            location: formData.location,
            userId,
            lat: formData.lat !== "" ? Number(formData.lat) : null,
            lng: formData.lng !== "" ? Number(formData.lng) : null,
          }),
        }
      );

      const data1 = await res1.json();

      if (!res1.ok) {
        const msg = data1.message || "Failed to add tracking update";
        setMessage(msg);
        setMessageType("danger");
        toast.error(msg);
        return;
      }

      const res2 = await fetch(
        `http://localhost:5000/api/orders/${editingOrder.id}/tracking`,
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            status: formData.status,
            current_location: formData.location,
          }),
        }
      );

      const data2 = await res2.json();

      if (!res2.ok) {
        const msg = data2.message || "Failed to update order tracking";
        setMessage(msg);
        setMessageType("danger");
        toast.error(msg);
        return;
      }

      setMessage("Tracking updated successfully");
      setMessageType("success");
      toast.success("Tracking updated successfully");

      setEditingOrder(null);
      setFormData({
        status: "Shipped",
        city: "",
        location: "",
        lat: "",
        lng: "",
      });

      fetchTrackingOrders();
    } catch (err) {
      const msg = "Server error";
      setMessage(msg);
      setMessageType("danger");
      toast.error(msg);
    }
  };

  const handleCancel = () => {
    setEditingOrder(null);
    setFormData({
      status: "Shipped",
      city: "",
      location: "",
      lat: "",
      lng: "",
    });
    setMessage("");
    setMessageType("");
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

  return (
    <div className="container py-5 dark-page">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fw-bold mb-1">Manage Tracking</h2>
          <p className="dark-muted mb-0">
            Add real order position for the customer map.
          </p>
        </div>
      </div>

      {message && (
        <div className={`alert alert-${messageType} py-2`}>
          {message}
        </div>
      )}

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card shadow-sm rounded-4 dark-card admin-hover-card">
            <div className="card-body p-4">
              <h4 className="fw-bold mb-4">Add Tracking Update</h4>

              {!editingOrder ? (
                <p className="dark-muted mb-0">
                  Select an order from the table to add a tracking update.
                </p>
              ) : (
                <form onSubmit={handleSave}>
                  <div className="mb-2">
                    <small className="dark-muted d-block">
                      Order: ORD-{editingOrder.id}
                    </small>
                    <small className="dark-muted d-block">
                      Customer: {editingOrder.full_name}
                    </small>
                    <small className="dark-muted d-block">
                      Destination City: {editingOrder.city_name || "-"}
                    </small>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Status</label>
                    <select
                      className="form-select dark-select admin-action-btn"
                      value={formData.status}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          status: e.target.value,
                        }))
                      }
                    >
                      {statuses
                        .filter((status) => status !== "All")
                        .map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Customer City</label>
                    <select
                      className="form-select dark-select admin-action-btn"
                      value={formData.city}
                      onChange={handleCityChange}
                    >
                      <option value="">Select city</option>
                      {lebaneseCities.map((city) => (
                        <option key={city.name} value={city.name}>
                          {city.name}
                        </option>
                      ))}
                    </select>
                    <small className="dark-muted">
                      Auto-filled from customer order, but you can change it if needed.
                    </small>
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Location Name</label>
                    <input
                      type="text"
                      className="form-control dark-input"
                      value={formData.location}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          location: e.target.value,
                        }))
                      }
                      placeholder="Example: Beirut Hub"
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label fw-semibold">Latitude</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control dark-input"
                      value={formData.lat}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          lat: e.target.value,
                        }))
                      }
                      placeholder="Example: 33.8938"
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label fw-semibold">Longitude</label>
                    <input
                      type="number"
                      step="any"
                      className="form-control dark-input"
                      value={formData.lng}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          lng: e.target.value,
                        }))
                      }
                      placeholder="Example: 35.5018"
                    />
                  </div>

                  <div className="d-flex gap-2">
                    <button type="submit" className="btn dark-btn-primary admin-action-btn">
                      Save Update
                    </button>
                    <button
                      type="button"
                      className="btn dark-btn-outline admin-action-btn"
                      onClick={handleCancel}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card shadow-sm rounded-4 dark-card admin-hover-card">
            <div className="card-body p-4 p-md-5">
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                <h4 className="fw-bold mb-0">Tracking Orders</h4>

                <div className="d-flex gap-2 w-100 w-md-auto">
                  <input
                    type="text"
                    className="form-control dark-input"
                    placeholder="Search orders..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />

                  <select
                    className="form-select dark-select admin-action-btn"
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    style={{ maxWidth: "180px" }}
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
                <div className="text-center py-4">Loading tracking orders...</div>
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle dark-table admin-table-row-hover">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>City</th>
                        <th>Current Location</th>
                        <th>Status</th>
                        <th className="text-end">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredOrders.length > 0 ? (
                        filteredOrders.map((order) => (
                          <tr key={order.id}>
                            <td data-label="Order ID" className="fw-semibold">
                              ORD-{order.id}
                            </td>
                            <td data-label="Customer">
                              <div>{order.full_name}</div>
                              <small className="dark-muted">{order.email}</small>
                            </td>
                            <td data-label="City">{order.city_name || "-"}</td>
                            <td data-label="Current Location">
                              {order.current_location || "-"}
                            </td>
                            <td data-label="Status">
                              <span className={`badge ${getStatusBadgeClass(order.status)}`}>
                                {order.status}
                              </span>
                            </td>
                            <td data-label="Action" className="text-end">
                              <button
                                className="btn btn-sm dark-btn-outline admin-action-btn"
                                onClick={() => handleEdit(order)}
                                disabled={order.status === "Cancelled"}
                              >
                                Update
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="6" className="text-center dark-muted py-4">
                            No tracking orders found.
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
      </div>
    </div>
  );
}

export default ManageTracking;