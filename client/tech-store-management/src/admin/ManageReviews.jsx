import React, { useEffect, useState } from "react";

function ManageReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  const fetchReviews = async () => {
    try {
      setLoading(true);
      setMessage("");

      const response = await fetch("http://localhost:5000/api/reviews", {
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Failed to load reviews");
        return;
      }

      setReviews(data.reviews || []);
    } catch (error) {
      setMessage("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleDelete = async (id) => {
    try {
      setMessage("");

      const response = await fetch(`http://localhost:5000/api/reviews/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Failed to delete review");
        return;
      }

      setReviews((prev) => prev.filter((review) => review.id !== id));
    } catch (error) {
      setMessage("Unable to connect to the server.");
    }
  };

  return (
    <div className="container py-5 dark-page">
      <div className="mb-4">
        <h2 className="fw-bold">Reviews</h2>
        <p className="dark-muted mb-0">
          View and manage customer reviews.
        </p>
      </div>

      {message && <div className="alert alert-danger">{message}</div>}

      <div className="card shadow-sm rounded-4 dark-card admin-hover-card">
        <div className="card-body p-4 p-md-5">
          {loading ? (
            <div className="text-center py-4">Loading reviews...</div>
          ) : reviews.length === 0 ? (
            <div className="dark-muted">No reviews found.</div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle dark-table admin-table-row-hover">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Product</th>
                    <th>Rating</th>
                    <th>Comment</th>
                    <th>Date</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map((review) => (
                    <tr key={review.id}>
                      <td data-label="Customer">{review.full_name}</td>
                      <td data-label="Product">{review.product_name}</td>
                      <td data-label="Rating">{review.rating} / 5</td>
                      <td data-label="Comment">{review.comment || "-"}</td>
                      <td data-label="Date">
                        {new Date(review.created_at).toLocaleDateString()}
                      </td>
                      <td data-label="Action" className="text-end">
                        <button
                          className="btn btn-sm btn-outline-danger admin-action-btn"
                          onClick={() => handleDelete(review.id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ManageReviews;