import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const getCurrentUser = () =>
    JSON.parse(localStorage.getItem("user") || "null");

  const getToken = () => localStorage.getItem("token");

  const getAuthHeaders = () => {
    const token = getToken();

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  const fetchCart = useCallback(async () => {
    const currentUser = getCurrentUser();
    const token = getToken();

    if (!currentUser?.id || !token) {
      setCartItems([]);
      return;
    }

    try {
      setLoading(true);

      const res = await fetch(
        `http://localhost:5000/api/cart/${currentUser.id}`,
        {
          headers: getAuthHeaders(),
        }
      );

      const data = await res.json();

      if (res.ok && data.success) {
        setCartItems(data.cartItems || data.cart || []);
      } else {
        setCartItems([]);
      }
    } catch (err) {
      console.error("Fetch cart error", err);
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (product) => {
    const currentUser = getCurrentUser();
    const token = getToken();

    if (!currentUser?.id || !product?.id || !token) return false;

    try {
      const res = await fetch("http://localhost:5000/api/cart/add", {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify({
          userId: currentUser.id,
          productId: product.id,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        console.error("Add to cart failed:", data.message);
        return false;
      }

      await fetchCart();
      return true;
    } catch (err) {
      console.error("Add to cart error", err);
      return false;
    }
  };

  const increaseQuantity = async (item) => {
    const token = getToken();
    if (!token) return false;

    try {
      const res = await fetch(`http://localhost:5000/api/cart/${item.id}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ quantity: item.quantity + 1 }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        console.error("Increase quantity failed:", data.message);
        return false;
      }

      await fetchCart();
      return true;
    } catch (err) {
      console.error("Increase quantity error", err);
      return false;
    }
  };

  const decreaseQuantity = async (item) => {
    const token = getToken();
    if (!token) return false;

    try {
      const res = await fetch(`http://localhost:5000/api/cart/${item.id}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify({ quantity: item.quantity - 1 }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        console.error("Decrease quantity failed:", data.message);
        return false;
      }

      await fetchCart();
      return true;
    } catch (err) {
      console.error("Decrease quantity error", err);
      return false;
    }
  };

  const removeFromCart = async (id) => {
    const token = getToken();
    if (!token) return false;

    try {
      const res = await fetch(`http://localhost:5000/api/cart/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        console.error("Remove from cart failed:", data.message);
        return false;
      }

      await fetchCart();
      return true;
    } catch (err) {
      console.error("Remove from cart error", err);
      return false;
    }
  };

  const clearCart = async () => {
    const currentUser = getCurrentUser();
    const token = getToken();

    if (!currentUser?.id || !token) return false;

    try {
      const res = await fetch(
        `http://localhost:5000/api/cart/clear/${currentUser.id}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
        }
      );

      const data = await res.json();

      if (!res.ok || !data.success) {
        console.error("Clear cart failed:", data.message);
        return false;
      }

      setCartItems([]);
      return true;
    } catch (err) {
      console.error("Clear cart error", err);
      return false;
    }
  };

  const cartCount = cartItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const cartTotal = cartItems.reduce(
    (total, item) => total + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal,
        loading,
        fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export default CartProvider;