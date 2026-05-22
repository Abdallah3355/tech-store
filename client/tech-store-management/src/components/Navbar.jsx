import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import logo from "../assets/images/auth-bg.jpg";

function Navbar() {
  const navigate = useNavigate();
  const { cartCount } = useCart();

  const role = localStorage.getItem("role");
  const isLoggedIn = !!localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark dark-navbar sticky-top shadow-sm">
      <div className="container">
        <Link
          className="navbar-brand d-flex align-items-center"
          to={role === "admin" ? "/admin/dashboard" : "/home"}
        >
          <img
            src={logo}
            alt="Tech Store"
            style={{
              height: "40px",
              width: "40px",
              objectFit: "cover",
              borderRadius: "8px",
              marginRight: "10px",
              flexShrink: 0,
            }}
          />
          <span className="fw-bold fs-5">Tech Store</span>
        </Link>

        <button
          className="navbar-toggler border-0 shadow-none"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarMain"
          aria-controls="navbarMain"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse mt-3 mt-lg-0" id="navbarMain">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 navbar-mobile-links">
            {role === "admin" ? (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/admin/dashboard">
                    Dashboard
                  </Link>
                </li>

                <li className="nav-item">
                  <Link className="nav-link" to="/admin/products">
                    Products
                  </Link>
                </li>

                <li className="nav-item">
                  <Link className="nav-link" to="/admin/orders">
                    Orders
                  </Link>
                </li>

                <li className="nav-item">
                  <Link className="nav-link" to="/admin/users">
                    Users
                  </Link>
                </li>

                <li className="nav-item">
                  <Link className="nav-link" to="/admin/tracking">
                    Tracking
                  </Link>
                </li>

                <li className="nav-item">
                  <Link className="nav-link" to="/admin/reviews">
                    Manage Reviews
                  </Link>
                </li>
                <li className="nav-item">
                     <Link className="nav-link" to="/admin/contacts">
                       Contact Messages
                     </Link>
                          </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/home">
                    Home
                  </Link>
                </li>

                <li className="nav-item">
                  <Link className="nav-link" to="/products">
                    Products
                  </Link>
                </li>
               

                {isLoggedIn && (
                  <>
                   <li className="nav-item">
             <Link className="nav-link" to="/contact">
               Contact us
              </Link>
              </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/tracking">
                        Tracking
                      </Link>
                    </li>

                    <li className="nav-item">
                      <Link className="nav-link" to="/profile">
                        Profile
                      </Link>
                    </li>
                     <li className="nav-item">
                   <Link className="nav-link" to="/about">
                       About us
                                 </Link>
                              </li>
                  </>
                )}
              </>
            )}
          </ul>

          <div className="d-flex flex-column flex-lg-row gap-2 gap-lg-3 align-items-stretch align-items-lg-center navbar-mobile-actions">
            {role === "customer" && isLoggedIn && (
              <Link
                to="/cart"
                className="btn btn-outline-light position-relative text-center"
              >
                🛒 Cart
                {cartCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            {!isLoggedIn ? (
              <div className="d-flex flex-column flex-lg-row gap-2">
                <Link to="/login" className="btn btn-outline-light text-center">
                  Login
                </Link>
                <Link to="/register" className="btn btn-light text-center">
                  Register
                </Link>
              </div>
            ) : (
              <button className="btn btn-outline-light" onClick={handleLogout}>
                Logout
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;