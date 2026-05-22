import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";

function ManageProducts() {
  const formCardRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [selectedImageFile, setSelectedImageFile] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    category: "Phones",
    brand: "",
    price: "",
    image: "",
    description: "",
    storage: "",
    ram: "",
    stock: "",
    status: "Active",
    discount: "",
    is_featured: false,
    is_flash_deal: false,
  });

  const [previewError, setPreviewError] = useState(false);

  const categories = ["All", "Phones", "Laptops", "PCs", "Tablets"];
  const fallbackImage = "https://placehold.co/600x400?text=No+Image";

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");

    return {
      Authorization: `Bearer ${token}`,
    };
  };

  const getImageUrl = (image) => {
    if (!image) return fallbackImage;

    if (image.startsWith("blob:") || image.startsWith("http")) {
      return image;
    }

    return `http://localhost:5000${image}`;
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:5000/api/products");
      const data = await response.json();

      if (!response.ok) {
        const msg = data.message || "Failed to fetch products";
        setMessage(msg);
        setMessageType("danger");
        toast.error(msg);
        return;
      }

      setProducts(data.products || []);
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
    fetchProducts();
  }, []);

  useEffect(() => {
    setPreviewError(false);
  }, [formData.image]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        (product.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.brand || "").toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [products, searchTerm, selectedCategory]);

  const resetForm = () => {
    setFormData({
      name: "",
      category: "Phones",
      brand: "",
      price: "",
      image: "",
      description: "",
      storage: "",
      ram: "",
      stock: "",
      status: "Active",
      discount: "",
      is_featured: false,
      is_flash_deal: false,
    });

    setSelectedImageFile(null);
    setEditingId(null);
    setPreviewError(false);
  };

  const handleAddNewClick = () => {
    resetForm();
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setSelectedImageFile(null);

    setFormData({
      name: product.name || "",
      category: product.category || "Phones",
      brand: product.brand || "",
      price: product.price || "",
      image: product.image || "",
      description: product.description || "",
      storage: product.storage || "",
      ram: product.ram || "",
      stock: product.stock || "",
      status: product.status || "Active",
      discount: product.discount || "",
      is_featured: Boolean(product.is_featured),
      is_flash_deal: Boolean(product.is_flash_deal),
    });

    setPreviewError(false);
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/products/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        const msg = data.message || "Failed to delete product";
        setMessage(msg);
        setMessageType("danger");
        toast.error(msg);
        return;
      }

      setMessage("Product deleted successfully.");
      setMessageType("success");
      toast.success("Product deleted successfully.");
      await fetchProducts();

      if (editingId === id) {
        resetForm();
      }
    } catch (error) {
      const msg = "Unable to connect to the server.";
      setMessage(msg);
      setMessageType("danger");
      toast.error(msg);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.brand.trim() ||
      formData.price === "" ||
      formData.stock === ""
    ) {
      const msg = "Please fill in all required fields.";
      setMessage(msg);
      setMessageType("danger");
      toast.error(msg);
      return;
    }

    if (!editingId && !selectedImageFile) {
      const msg = "Please upload a product image.";
      setMessage(msg);
      setMessageType("danger");
      toast.error(msg);
      return;
    }

    try {
      const payload = new FormData();

      payload.append("name", formData.name);
      payload.append("category", formData.category);
      payload.append("brand", formData.brand);
      payload.append("price", Number(formData.price));
      payload.append("description", formData.description);
      payload.append("storage", formData.storage);
      payload.append("ram", formData.ram);
      payload.append("stock", Number(formData.stock));
      payload.append("status", formData.status);
      payload.append("discount", Number(formData.discount || 0));
      payload.append("is_featured", formData.is_featured ? "1" : "0");
      payload.append("is_flash_deal", formData.is_flash_deal ? "1" : "0");

      if (selectedImageFile) {
        payload.append("image", selectedImageFile);
      }

      const url = editingId
        ? `http://localhost:5000/api/products/${editingId}`
        : "http://localhost:5000/api/products";

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: payload,
      });

      const data = await response.json();

      if (!response.ok) {
        const msg = data.message || "Operation failed";
        setMessage(msg);
        setMessageType("danger");
        toast.error(msg);
        return;
      }

      const successMsg = editingId
        ? "Product updated successfully."
        : "Product added successfully.";

      setMessage(successMsg);
      setMessageType("success");
      toast.success(successMsg);

      resetForm();
      await fetchProducts();
    } catch (error) {
      const msg = "Unable to connect to the server.";
      setMessage(msg);
      setMessageType("danger");
      toast.error(msg);
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "Active":
        return "bg-success";
      case "Low Stock":
        return "bg-warning text-dark";
      case "Inactive":
        return "bg-secondary";
      default:
        return "bg-primary";
    }
  };

  const previewSrc =
    formData.image && !previewError ? getImageUrl(formData.image) : fallbackImage;

  return (
    <div className="container py-5 dark-page">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-3">
        <div>
          <h2 className="fw-bold mb-1">Manage Products</h2>
          <p className="dark-muted mb-0">
            Add, edit, and control featured products and flash deals.
          </p>
        </div>

        <button
          className="btn dark-btn-primary admin-action-btn"
          onClick={handleAddNewClick}
        >
          Add New Product
        </button>
      </div>

      {message && <div className={`alert alert-${messageType} py-2`}>{message}</div>}

      <div className="row g-4">
        <div className="col-lg-4">
          <div
            className="card shadow-sm rounded-4 dark-card admin-hover-card"
            ref={formCardRef}
          >
            <div className="card-body p-4">
              <h4 className="fw-bold mb-4">
                {editingId ? "Edit Product" : "Add Product"}
              </h4>

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label fw-semibold">Product Name</label>
                  <input
                    type="text"
                    className="form-control dark-input"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Enter product name"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Category</label>
                  <select
                    className="form-select dark-select"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                  >
                    <option value="Phones">Phones</option>
                    <option value="Laptops">Laptops</option>
                    <option value="PCs">PCs</option>
                    <option value="Tablets">Tablets</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Brand</label>
                  <input
                    type="text"
                    className="form-control dark-input"
                    value={formData.brand}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, brand: e.target.value }))
                    }
                    placeholder="Enter brand"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Product Image</label>
                  <input
                    type="file"
                    className="form-control dark-input"
                    accept="image/png, image/jpeg, image/jpg, image/webp"
                    onChange={(e) => {
                      const file = e.target.files[0];

                      if (file) {
                        setSelectedImageFile(file);
                        setFormData((prev) => ({
                          ...prev,
                          image: URL.createObjectURL(file),
                        }));
                      }
                    }}
                  />
                  <div className="form-text dark-muted">
                    Upload image from your computer. Allowed: JPG, PNG, JPEG,
                    WEBP.
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Image Preview</label>
                  <div
                    className="border rounded-3 overflow-hidden dark-card-2"
                    style={{ borderColor: "#374151" }}
                  >
                    <img
                      src={previewSrc}
                      alt="Preview"
                      style={{
                        width: "100%",
                        height: "220px",
                        objectFit: "contain",
                        backgroundColor: "#ffffff",
                        display: "block",
                      }}
                      onError={() => setPreviewError(true)}
                    />
                  </div>
                  {formData.image && previewError && (
                    <small className="text-danger">
                      This image is not loading. Check the image and try again.
                    </small>
                  )}
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Description</label>
                  <textarea
                    className="form-control dark-textarea"
                    rows="3"
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Enter description"
                  ></textarea>
                </div>

                <div className="row">
                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">Storage</label>
                    <input
                      type="text"
                      className="form-control dark-input"
                      value={formData.storage}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          storage: e.target.value,
                        }))
                      }
                      placeholder="e.g. 256GB"
                    />
                  </div>

                  <div className="col-md-6 mb-3">
                    <label className="form-label fw-semibold">RAM</label>
                    <input
                      type="text"
                      className="form-control dark-input"
                      value={formData.ram}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, ram: e.target.value }))
                      }
                      placeholder="e.g. 12GB"
                    />
                  </div>
                </div>

                <div className="row">
                  <div className="col-md-4 mb-3">
                    <label className="form-label fw-semibold">Price</label>
                    <input
                      type="number"
                      className="form-control dark-input"
                      value={formData.price}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          price: e.target.value,
                        }))
                      }
                      placeholder="Price"
                    />
                  </div>

                  <div className="col-md-4 mb-3">
                    <label className="form-label fw-semibold">Stock</label>
                    <input
                      type="number"
                      className="form-control dark-input"
                      value={formData.stock}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          stock: e.target.value,
                        }))
                      }
                      placeholder="Stock"
                    />
                  </div>

                  <div className="col-md-4 mb-3">
                    <label className="form-label fw-semibold">Discount %</label>
                    <input
                      type="number"
                      className="form-control dark-input"
                      value={formData.discount}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          discount: e.target.value,
                        }))
                      }
                      placeholder="0"
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-semibold">Status</label>
                  <select
                    className="form-select dark-select"
                    value={formData.status}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        status: e.target.value,
                      }))
                    }
                  >
                    <option value="Active">Active</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div className="form-check mb-2">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="isFeatured"
                    checked={formData.is_featured}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        is_featured: e.target.checked,
                      }))
                    }
                  />
                  <label className="form-check-label fw-semibold" htmlFor="isFeatured">
                    Featured Product
                  </label>
                </div>

                <div className="form-check mb-4">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="isFlashDeal"
                    checked={formData.is_flash_deal}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        is_flash_deal: e.target.checked,
                      }))
                    }
                  />
                  <label className="form-check-label fw-semibold" htmlFor="isFlashDeal">
                    Flash Deal
                  </label>
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="submit"
                    className="btn dark-btn-primary admin-action-btn"
                  >
                    {editingId ? "Save Changes" : "Add Product"}
                  </button>

                  {editingId && (
                    <button
                      type="button"
                      className="btn dark-btn-outline admin-action-btn"
                      onClick={resetForm}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <div className="card shadow-sm rounded-4 dark-card admin-hover-card">
            <div className="card-body p-4 p-md-5">
              <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                <h4 className="fw-bold mb-0">Product Inventory</h4>

                <div className="d-flex gap-2 w-100 w-md-auto">
                  <input
                    type="text"
                    className="form-control dark-input"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />

                  <select
                    className="form-select dark-select admin-action-btn"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    style={{ maxWidth: "180px" }}
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {loading ? (
                <div className="text-center py-4">Loading products...</div>
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle dark-table admin-table-row-hover">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Category</th>
                        <th>Brand</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Status</th>
                        <th>Featured</th>
                        <th>Flash Deal</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredProducts.length > 0 ? (
                        filteredProducts.map((product) => (
                          <tr key={product.id}>
                            <td data-label="Name" className="fw-semibold">
                              {product.name}
                            </td>
                            <td data-label="Category">{product.category}</td>
                            <td data-label="Brand">{product.brand}</td>
                            <td data-label="Price">${product.price}</td>
                            <td data-label="Stock">{product.stock}</td>
                            <td data-label="Status">
                              <span
                                className={`badge ${getStatusBadgeClass(
                                  product.status
                                )}`}
                              >
                                {product.status}
                              </span>
                            </td>
                            <td data-label="Featured">
                              {product.is_featured ? (
                                <span className="badge bg-primary">Yes</span>
                              ) : (
                                <span className="badge dark-badge">No</span>
                              )}
                            </td>
                            <td data-label="Flash Deal">
                              {product.is_flash_deal ? (
                                <span className="badge bg-danger">Yes</span>
                              ) : (
                                <span className="badge dark-badge">No</span>
                              )}
                            </td>
                            <td data-label="Actions" className="text-end">
                              <div className="d-flex justify-content-end gap-2">
                                <button
                                  className="btn btn-sm btn-outline-primary admin-action-btn"
                                  onClick={() => handleEdit(product)}
                                >
                                  Edit
                                </button>
                                <button
                                  className="btn btn-sm btn-outline-danger admin-action-btn"
                                  onClick={() => handleDelete(product.id)}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="9" className="text-center dark-muted py-4">
                            No products found.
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

export default ManageProducts;