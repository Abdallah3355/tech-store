import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import Footer from "../components/Footer";
import { useCart } from "../context/CartContext";
import productImages from "../data/productImages";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [error, setError] = useState("");
  const [addingToCart, setAddingToCart] = useState(false);
  const [added, setAdded] = useState(false);

  const fallbackImage = "https://placehold.co/600x400?text=No+Image";

  const getImageUrl = (image) => {
    if (!image) return fallbackImage;

    if (image.startsWith("http") || image.startsWith("blob:")) {
      return image;
    }

    if (image.startsWith("/uploads")) {
      return `http://localhost:5000${image}`;
    }

    return image;
  };

  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`http://localhost:5000/api/products/${id}`);
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to load product");
        return;
      }

      setProduct(data.product);
    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchReviews = useCallback(async () => {
    try {
      setReviewsLoading(true);

      const res = await fetch(`http://localhost:5000/api/reviews/product/${id}`);
      const data = await res.json();

      if (res.ok) {
        setReviews(data.reviews || []);
      }
    } catch {
      setReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
    fetchReviews();
  }, [fetchProduct, fetchReviews]);

  const imageSrc = useMemo(() => {
    if (!product) return fallbackImage;

    return productImages[product.name] || getImageUrl(product.image);
  }, [product]);

  const renderStars = (rating) => {
    const rounded = Math.round(Number(rating || 0));
    return "★".repeat(rounded) + "☆".repeat(5 - rounded);
  };

  const handleAddToCart = async () => {
    if (!user?.id) {
      toast.info("Please login first");
      navigate("/login");
      return;
    }

    if (!product || Number(product.stock) <= 0) {
      toast.error("Product is out of stock");
      return;
    }

    try {
      setAddingToCart(true);

      const success = await addToCart(product);

      if (!success) {
        toast.error("Failed to add product to cart");
        return;
      }

      setAdded(true);
      toast.success("Added to cart");

      setTimeout(() => setAdded(false), 2000);
    } catch {
      toast.error("Something went wrong");
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <>
        <div className="container py-5 text-center dark-page">
          Loading product...
        </div>
        <Footer />
      </>
    );
  }

  if (error || !product) {
    return (
      <>
        <div className="container py-5 dark-page">
          <div className="alert alert-danger">
            {error || "Product not found"}
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <div className="container py-5 dark-page">
        <div className="row g-4">
          <div className="col-lg-6">
            <div className="card shadow-sm rounded-4 dark-card overflow-hidden">
              <div
                className="card-body p-4 d-flex align-items-center justify-content-center"
                style={{
                  minHeight: "460px",
                  background: "#f8fafc",
                }}
              >
                <img
                  src={imageSrc}
                  alt={product.name}
                  className="img-fluid rounded-4"
                  style={{
                    width: "100%",
                    height: "420px",
                    objectFit: "contain",
                  }}
                  onError={(e) => {
                    e.currentTarget.src = fallbackImage;
                  }}
                />
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card shadow-sm rounded-4 h-100 dark-card">
              <div className="card-body p-4 p-md-5">
                <h2 className="fw-bold mb-2">{product.name}</h2>

                <p className="dark-muted mb-2">
                  {product.brand} • {product.category}
                </p>

                <div className="mb-3">
                  <span style={{ color: "#facc15", fontSize: "18px" }}>
                    {renderStars(product.averageRating)}
                  </span>

                  <span className="ms-2 dark-muted">
                    {Number(product.averageRating || 0).toFixed(1)} / 5
                  </span>

                  <span className="ms-2 dark-muted">
                    ({product.totalReviews || 0} reviews)
                  </span>
                </div>

                <div className="mb-3">
                  <span
                    className="fs-4 fw-bold"
                    style={{ color: "var(--primary)" }}
                  >
                    ${Number(product.price || 0).toFixed(2)}
                  </span>
                </div>

                <p className="mb-4">
                  {product.description || "No description available."}
                </p>

                <p className="mb-4">
                  <strong>Stock:</strong>{" "}
                  <span
                    className={
                      Number(product.stock) > 0
                        ? "text-success"
                        : "text-danger"
                    }
                  >
                    {Number(product.stock) > 0
                      ? product.stock
                      : "Out of stock"}
                  </span>
                </p>

                <button
                  className={`btn ${
                    added
                      ? "btn-success"
                      : Number(product.stock) <= 0
                      ? "btn-secondary"
                      : "dark-btn-primary"
                  }`}
                  onClick={handleAddToCart}
                  disabled={Number(product.stock) <= 0 || addingToCart}
                >
                  {Number(product.stock) <= 0
                    ? "Out of Stock"
                    : addingToCart
                    ? "Adding..."
                    : added
                    ? "✓ Added"
                    : "Add to Cart"}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <div className="card dark-card p-4">
            <h4 className="fw-bold mb-4">Customer Reviews</h4>

            {reviewsLoading ? (
              <div className="text-center">Loading reviews...</div>
            ) : reviews.length === 0 ? (
              <p className="dark-muted">No reviews yet.</p>
            ) : (
              reviews.map((review) => (
                <div key={review.id} className="mb-3 border-bottom pb-2">
                  <strong>{review.full_name}</strong>

                  <div style={{ color: "#facc15" }}>
                    {renderStars(review.rating)}
                  </div>

                  <p className="mb-0 dark-muted">
                    {review.comment || "No comment provided."}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default ProductDetails;