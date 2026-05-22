import React from "react";

function CartToast({ show }) {
  return (
    <div
      style={{
        position: "fixed",
        top: "20px",
        right: "20px",
        background: "#198754",
        color: "white",
        padding: "12px 18px",
        borderRadius: "10px",
        boxShadow: "0 5px 15px rgba(0,0,0,0.2)",
        opacity: show ? 1 : 0,
        transform: show ? "translateY(0)" : "translateY(-20px)",
        transition: "all 0.4s ease",
        zIndex: 2000,
      }}
    >
      ✓ Item added to cart
    </div>
  );
}

export default CartToast;