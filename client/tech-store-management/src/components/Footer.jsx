import React from "react";
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer-dark pt-5 pb-3 mt-5">
      <div className="container">
        <div className="row g-4">

          {/* Store Info */}
          <div className="col-12 col-md-4 text-center text-md-start">
            <h4 className="fw-bold mb-3">Tech Store</h4>
            <p className="footer-text">
              Your destination for the latest phones, laptops, PCs, and tablets.
              Discover modern technology with great prices and reliable service.
            </p>

            <div className="mt-3 d-flex justify-content-center justify-content-md-start gap-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="footer-icon"
              >
                <i className="bi bi-instagram"></i>
              </a>

              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="footer-icon"
              >
                <i className="bi bi-facebook"></i>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="col-6 col-md-4 text-center text-md-start">
            <h5 className="fw-semibold mb-3">Quick Links</h5>

            <ul className="list-unstyled">
              <li><Link to="/home" className="footer-link">Home</Link></li>
              <li><Link to="/products" className="footer-link">Products</Link></li>
              <li><Link to="/cart" className="footer-link">Cart</Link></li>
              <li><Link to="/tracking" className="footer-link">Tracking</Link></li>
              <li><Link to="/profile" className="footer-link">Profile</Link></li>
              <Link to="/about" className="text-decoration-none">  About Us</Link>
            </ul>
          </div>

          {/* Contact */}
          <div className="col-6 col-md-4 text-center text-md-start">
            <h5 className="fw-semibold mb-3">Contact</h5>

            <p className="footer-text">
              <i className="bi bi-envelope me-2"></i>
                    techstoreproject2@gmail.com            
                    </p>

            <p className="footer-text">
              <i className="bi bi-telephone me-2"></i>
              +961 70 000 000
            </p>

            <p className="footer-text">
              <i className="bi bi-geo-alt me-2"></i>
              Zahle, Lebanon
            </p>
          </div>

        </div>

        <hr className="footer-divider my-4" />

        <div className="text-center">
          <p className="mb-0 small footer-text">
            © 2026 Tech Store. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;