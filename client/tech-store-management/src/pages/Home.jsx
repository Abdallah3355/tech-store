import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import productImages from "../data/productImages";
import heroBanner from "../assets/images/hero-banner.jpg";

function Home() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const categories = [
    { name: "Phones", icon: "📱" },
    { name: "Laptops", icon: "💻" },
    { name: "PCs", icon: "🖥️" },
    { name: "Tablets", icon: "📲" },
  ];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("http://localhost:5000/api/products");
        const data = await response.json();

        if (!response.ok) {
          setError(data.message || "Failed to load products");
          return;
        }

        setProducts(data.products || []);
      } catch (err) {
        setError("Unable to connect to the server.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const normalizedProducts = useMemo(() => {
    return products.map((product) => ({
      ...product,
      image: productImages[product.name] || getImageUrl(product.image),
    }));
  }, [products]);

  const featuredProducts = useMemo(() => {
    return normalizedProducts.filter((product) => Boolean(product.is_featured));
  }, [normalizedProducts]);

  const flashDeals = useMemo(() => {
    return normalizedProducts.filter((product) =>
      Boolean(product.is_flash_deal)
    );
  }, [normalizedProducts]);

  const handleGrabDeal = (productId) => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    navigate(`/products/${productId}`);
  };

  return (
    <>
      <div className="container py-4 py-md-5 dark-page">
        <div
          className="p-4 p-md-5 mb-5 rounded-4 text-white home-hero"
          style={{ background: "linear-gradient(135deg, #1e3a8a, #0d6efd)" }}
        >
          <div className="row align-items-center g-4">
            <div className="col-md-7">
              <h1 className="fw-bold mb-3 home-hero-title">
                Latest Tech Devices at the Best Prices
              </h1>

              <p className="lead mb-4 home-hero-text">
                Explore phones, laptops, PCs, and tablets in one modern online
                store.
              </p>

              <button
                className="btn btn-light btn-lg home-hero-btn"
                onClick={() => navigate("/products")}
              >
                Shop Now
              </button>
            </div>

            <div className="col-md-5 text-center">
              <img
                src={heroBanner}
                alt="Tech Store Banner"
                className="img-fluid rounded-4 shadow"
                style={{
                  maxHeight: "280px",
                  objectFit: "cover",
                  width: "100%",
                }}
              />
            </div>
          </div>
        </div>

        <section className="mb-5">
          <h2 className="fw-bold text-center mb-4 text-danger">
            ⚡ Flash Deals
          </h2>

          {loading ? (
            <div className="text-center py-4">Loading flash deals...</div>
          ) : error ? (
            <div className="alert alert-danger text-center rounded-4">
              {error}
            </div>
          ) : flashDeals.length > 0 ? (
            <div className="row g-4">
              {flashDeals.map((product) => {
                const discountedPrice =
                  Number(product.price) -
                  (Number(product.price) * Number(product.discount || 0)) / 100;

                return (
                  <div className="col-sm-6 col-lg-4" key={product.id}>
                    <div className="card shadow-sm rounded-4 h-100 dark-card">
                      <div className="position-relative bg-white rounded-top-4">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="card-img-top rounded-top-4 p-3"
                          style={{
                            height: "210px",
                            width: "100%",
                            objectFit: "contain",
                            backgroundColor: "#ffffff",
                          }}
                          onError={(e) => {
                            e.currentTarget.src = fallbackImage;
                          }}
                        />

                        <span className="badge bg-danger position-absolute top-0 start-0 m-2 fs-6">
                          -{product.discount || 0}%
                        </span>
                      </div>

                      <div className="card-body d-flex flex-column">
                        <h5 className="fw-semibold">{product.name}</h5>

                        <p className="dark-muted small mb-1">
                          {product.brand} • {product.category}
                        </p>

                        <p className="small dark-muted mb-2">
                          {product.ram} RAM • {product.storage}
                        </p>

                        <p className="mb-3">
                          <span className="text-decoration-line-through dark-muted me-2">
                            ${Number(product.price).toFixed(2)}
                          </span>

                          <span className="fw-bold text-danger fs-5">
                            ${discountedPrice.toFixed(2)}
                          </span>
                        </p>

                        <button
                          className="btn btn-danger mt-auto"
                          onClick={() => handleGrabDeal(product.id)}
                        >
                          Grab Deal
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="alert alert-warning text-center rounded-4">
              No flash deals available right now.
            </div>
          )}
        </section>

        <section className="mb-5">
          <h2 className="fw-bold mb-4 text-center">Shop by Category</h2>

          <div className="row g-4">
            {categories.map((category, index) => (
              <div className="col-6 col-md-3" key={index}>
                <div
                  className="card text-center shadow-sm rounded-4 h-100 dark-card category-card"
                  style={{ cursor: "pointer" }}
                  onClick={() =>
                    navigate(`/products?category=${category.name}`)
                  }
                >
                  <div className="card-body py-4">
                    <div style={{ fontSize: "2.5rem" }}>{category.icon}</div>
                    <h5 className="mt-3 mb-0">{category.name}</h5>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="fw-bold mb-4 text-center">Latest Devices</h2>

          {loading ? (
            <div className="text-center py-4">Loading Latest products...</div>
          ) : error ? (
            <div className="alert alert-danger text-center rounded-4">
              {error}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="row g-4">
              {featuredProducts.map((product) => (
                <div className="col-sm-6 col-lg-4" key={product.id}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          ) : (
            <div className="alert alert-warning text-center rounded-4">
              No featured products available.
            </div>
          )}
        </section>
      </div>

      <Footer />
    </>
  );
}

export default Home;