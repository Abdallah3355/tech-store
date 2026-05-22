import React from "react";
import Footer from "../components/Footer";

function About() {
  return (
    <>
      <div className="container py-5 dark-page">
        <div className="text-center mb-5">
          <h2 className="fw-bold">About Tech Store</h2>
          <p className="dark-muted">
            Learn more about our mission, vision, and services.
          </p>
        </div>

        <div className="card dark-card p-4 mb-4">
          <h4 className="fw-bold mb-3">Who We Are</h4>
          <p className="dark-muted">
            Tech Store is a modern e-commerce platform designed to provide
            customers with the latest electronic devices including phones,
            laptops, PCs, and tablets. Our platform focuses on delivering a
            smooth and professional shopping experience.
          </p>
        </div>

        <div className="card dark-card p-4 mb-4">
          <h4 className="fw-bold mb-3">Our Mission</h4>
          <p className="dark-muted">
            Our mission is to make technology accessible to everyone by offering
            high-quality products, competitive prices, and a secure shopping
            environment.
          </p>
        </div>

        <div className="card dark-card p-4 mb-4">
          <h4 className="fw-bold mb-3">Our Vision</h4>
          <p className="dark-muted">
            We aim to become one of the leading online tech stores by combining
            innovation, reliability, and customer satisfaction.
          </p>
        </div>

        <div className="card dark-card p-4">
          <h4 className="fw-bold mb-3">Why Choose Us?</h4>
          <ul className="dark-muted">
            <li>✔ Wide range of modern devices</li>
            <li>✔ Secure payment system</li>
            <li>✔ Real-time order tracking</li>
            <li>✔ Professional user experience</li>
            <li>✔ Customer support and feedback system</li>
          </ul>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default About;