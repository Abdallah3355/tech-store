import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import Footer from "../components/Footer";

function Products() {
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedBrand, setSelectedBrand] = useState("All");
  const [sortOption, setSortOption] = useState("default");
  const [maxPrice, setMaxPrice] = useState(5000);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const category = params.get("category");

    if (category) {
      setSelectedCategory(category);
    } else {
      setSelectedCategory("All");
    }
  }, [location]);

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

  const categories = ["All", "Phones", "Laptops", "PCs", "Tablets"];
  const brands = ["All", ...new Set(products.map((product) => product.brand))];

  const filteredProducts = useMemo(() => {
    let filtered = products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.brand.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;

      const matchesBrand =
        selectedBrand === "All" || product.brand === selectedBrand;

      const matchesPrice = Number(product.price) <= maxPrice;

      return matchesSearch && matchesCategory && matchesBrand && matchesPrice;
    });

    if (sortOption === "priceLowToHigh") {
      filtered.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortOption === "priceHighToLow") {
      filtered.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortOption === "nameAZ") {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortOption === "nameZA") {
      filtered.sort((a, b) => b.name.localeCompare(a.name));
    }

    return filtered;
  }, [products, searchTerm, selectedCategory, selectedBrand, sortOption, maxPrice]);

  return (
    <>
      <div className="container py-5 dark-page">
        <div className="mb-4 text-center">
          <h2 className="fw-bold mb-3">All Products</h2>
          <p className="dark-muted">
            Browse the latest phones, laptops, PCs, and tablets.
          </p>
        </div>

        <div className="card shadow-sm rounded-4 mb-4 dark-card">
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-4">
                <input
                  type="text"
                  className="form-control dark-input"
                  placeholder="Search by product or brand..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="col-md-2">
                <select
                  className="form-select dark-select"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  {categories.map((category, index) => (
                    <option key={index} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-2">
                <select
                  className="form-select dark-select"
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                >
                  {brands.map((brand, index) => (
                    <option key={index} value={brand}>
                      {brand}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-2">
                <select
                  className="form-select dark-select"
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                >
                  <option value="default">Sort By</option>
                  <option value="priceLowToHigh">Price: Low to High</option>
                  <option value="priceHighToLow">Price: High to Low</option>
                  <option value="nameAZ">Name: A to Z</option>
                  <option value="nameZA">Name: Z to A</option>
                </select>
              </div>

              <div className="col-md-2">
                <label className="form-label small fw-semibold mb-1">
                  Max Price: ${maxPrice}
                </label>
                <input
                  type="range"
                  className="form-range"
                  min="100"
                  max="5000"
                  step="100"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="d-flex justify-content-between align-items-center mb-4">
          <h5 className="mb-0">Products Found: {filteredProducts.length}</h5>

          <button
            className="btn dark-btn-outline btn-sm"
            onClick={() => {
              setSearchTerm("");
              setSelectedCategory("All");
              setSelectedBrand("All");
              setSortOption("default");
              setMaxPrice(5000);
            }}
          >
            Reset Filters
          </button>
        </div>

        {loading ? (
          <div className="text-center py-5">Loading products...</div>
        ) : error ? (
          <div className="alert alert-danger text-center rounded-4">{error}</div>
        ) : (
          <div className="row g-4">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <div className="col-sm-6 col-lg-4" key={product.id}>
                  <ProductCard product={product} />
                </div>
              ))
            ) : (
              <div className="col-12">
                <div className="alert alert-warning text-center rounded-4">
                  No products found.
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <Footer />
    </>
  );
}

export default Products;