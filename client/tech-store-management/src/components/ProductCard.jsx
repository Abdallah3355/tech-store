import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useCart } from "../context/CartContext";
import productImages from "../data/productImages";

function ProductCard({ product }) {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);

  if (!product) return null;

  const isLoggedIn = !!localStorage.getItem("token");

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

  const imageSrc =
    productImages[product.name] || getImageUrl(product.image);

  const stock = Number(product.stock || 0);
  const isOutOfStock = stock <= 0;

  const renderStars = (rating) => {
    const rounded = Math.round(Number(rating || 0));
    return "★".repeat(rounded) + "☆".repeat(5 - rounded);
  };

  const handleAddToCart = async () => {
    if (!isLoggedIn) {
      toast.info("Please login first");
      navigate("/login");
      return;
    }

    if (isOutOfStock) {
      toast.error("Product is out of stock");
      return;
    }

    try {
      setAdding(true);

      const success = await addToCart(product);

      if (!success) {
        toast.error("Failed to add product to cart");
        return;
      }

      setAdded(true);
      toast.success("Added to cart");

      setTimeout(() => {
        setAdded(false);
      }, 2000);
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="card shadow-sm rounded-4 h-100 dark-card overflow-hidden">
      <div
        className="rounded-top-4 d-flex align-items-center justify-content-center"
        style={{
          height: "280px",
          background: "#f8fafc",
          padding: "16px",
        }}
      >
        <img
          src={imageSrc}
          alt={product.name}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
          }}
          onError={(e) => {
            e.currentTarget.src = fallbackImage;
          }}
        />
      </div>

      <div className="card-body d-flex flex-column">
        <h5 className="fw-semibold">{product.name}</h5>

        <p className="dark-muted mb-1">
          {product.brand} • {product.category}
        </p>

        <p className="small dark-muted mb-2">
          {product.ram} RAM • {product.storage}
        </p>

        <div className="mb-2">
          <span style={{ color: "#facc15", fontSize: "14px" }}>
            {renderStars(product.averageRating)}
          </span>

          <span className="ms-2 small dark-muted">
            {Number(product.averageRating || 0).toFixed(1)} (
            {product.totalReviews || 0})
          </span>
        </div>

        <p className="fw-bold fs-5 mb-2" style={{ color: "var(--primary)" }}>
          ${Number(product.price).toFixed(2)}
        </p>

        <p className="small mb-3">
          <span
            className={
              isOutOfStock
                ? "text-danger fw-semibold"
                : "text-success fw-semibold"
            }
          >
            {isOutOfStock ? "Out of stock" : `${stock} available`}
          </span>
        </p>

        <div className="mt-auto d-flex gap-2">
          <Link to={`/products/${product.id}`} className="btn dark-btn-outline w-50">
            Details
          </Link>

          <button
            className={`btn w-50 ${
              added
                ? "btn-success"
                : isOutOfStock
                ? "btn-secondary"
                : "dark-btn-primary"
            }`}
            onClick={handleAddToCart}
            disabled={isOutOfStock || adding}
          >
            {isOutOfStock
              ? "Out of Stock"
              : adding
              ? "Adding..."
              : added
              ? "✓ Added"
              : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;