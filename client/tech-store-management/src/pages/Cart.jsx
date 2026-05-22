import React, { useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import Footer from "../components/Footer";
import { useCart } from "../context/CartContext";
import productImages from "../data/productImages";

function Cart() {
  const navigate = useNavigate();
  const {
    cartItems,
    removeFromCart,
    increaseQuantity,
    decreaseQuantity,
    cartTotal,
    clearCart,
    fetchCart,
  } = useCart();

  const fallbackImage = "https://placehold.co/600x400?text=No+Image";

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const hasOutOfStockItems = useMemo(() => {
    return cartItems.some((item) => Number(item.stock) <= 0);
  }, [cartItems]);

  return (
    <>
      <div className="container py-5 dark-page">
        <div className="mb-4">
          <h2 className="fw-bold">Your Cart</h2>
          <p className="dark-muted">
            Review your selected products before checkout.
          </p>
        </div>

        {cartItems.length === 0 ? (
          <div className="text-center py-5">
            <h4 className="mb-3">Your cart is empty</h4>
            <Link to="/products" className="btn dark-btn-primary">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            <div className="col-lg-8">
              {cartItems.map((item) => {
                const imageSrc =
                  productImages[item.name] || item.image || fallbackImage;

                const isOutOfStock = Number(item.stock) <= 0;
                const reachedMaxStock =
                  Number(item.quantity) >= Number(item.stock) &&
                  Number(item.stock) > 0;

                return (
                  <div
                    key={item.id}
                    className="card shadow-sm rounded-4 mb-3 dark-card"
                  >
                    <div className="card-body p-3 p-md-4">
                      <div className="row align-items-center g-3">
                        <div className="col-12 col-sm-4 col-md-3">
                          <img
                            src={imageSrc}
                            alt={item.name}
                            className="img-fluid rounded-3"
                            style={{
                              height: "120px",
                              objectFit: "cover",
                              width: "100%",
                            }}
                            onError={(e) => {
                              e.currentTarget.src = fallbackImage;
                            }}
                          />
                        </div>

                        <div className="col-12 col-sm-8 col-md-4">
                          <h5 className="fw-semibold mb-1">{item.name}</h5>
                          <p className="dark-muted mb-1">
                            {item.brand} • {item.category}
                          </p>
                          <p className="fw-bold mb-1" style={{ color: "var(--primary)" }}>
                            ${Number(item.price).toFixed(2)}
                          </p>

                          <small
                            className={
                              isOutOfStock
                                ? "text-danger fw-semibold"
                                : "text-success"
                            }
                          >
                            {isOutOfStock
                              ? "Out of stock"
                              : `${item.stock} available`}
                          </small>

                          {reachedMaxStock && !isOutOfStock && (
                            <div>
                              <small className="text-warning fw-semibold">
                                Max quantity reached
                              </small>
                            </div>
                          )}
                        </div>

                        <div className="col-12 col-md-3">
                          <div className="d-flex align-items-center justify-content-md-center gap-2 cart-qty-wrap">
                            <button
                              className="btn dark-btn-outline btn-sm cart-qty-btn"
                              onClick={() => decreaseQuantity(item)}
                              disabled={item.quantity <= 1}
                            >
                              -
                            </button>

                            <span className="fw-semibold px-2">{item.quantity}</span>

                            <button
                              className="btn dark-btn-outline btn-sm cart-qty-btn"
                              onClick={() => increaseQuantity(item)}
                              disabled={isOutOfStock || reachedMaxStock}
                            >
                              +
                            </button>
                          </div>
                        </div>

                        <div className="col-12 col-md-2 text-md-end">
                          <button
                            className="btn btn-outline-danger btn-sm cart-remove-btn"
                            onClick={() => removeFromCart(item.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="col-lg-4">
              <div className="card shadow-sm rounded-4 dark-card">
                <div className="card-body p-4">
                  <h4 className="fw-bold mb-4">Order Summary</h4>

                  {hasOutOfStockItems && (
                    <div className="alert alert-danger py-2">
                      Some items are out of stock. Remove them before checkout.
                    </div>
                  )}

                  <div className="d-flex justify-content-between mb-3">
                    <span>Total</span>
                    <span className="fw-bold">${cartTotal.toFixed(2)}</span>
                  </div>

                  <button
                    className="btn dark-btn-primary w-100 mb-2"
                    onClick={() => navigate("/checkout")}
                    disabled={hasOutOfStockItems}
                  >
                    Proceed to Checkout
                  </button>

                  <button
                    className="btn btn-outline-danger w-100"
                    onClick={clearCart}
                  >
                    Clear Cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </>
  );
}

export default Cart;