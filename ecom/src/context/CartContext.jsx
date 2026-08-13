import React, { createContext, useContext, useEffect, useState } from "react";
import { useToast } from "./ToastContext";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);
const STORAGE_KEY = "aushop_cart";

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

// -----------------------------------------------------------------------
// Cart is intentionally frontend-only (localStorage), not a database
// table. It's temporary, per-browser shopping state — not something that
// needs a round-trip to the server on every click. Login is still
// required to use it (the teacher's requirement): a guest clicking
// "Add to Cart" gets the login/register modal instead.
// -----------------------------------------------------------------------
export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart);
  const { showToast } = useToast();
  const { isLoggedIn, openLogin } = useAuth();

  useEffect(() => {
    saveCart(items);
  }, [items]);

  const requireLogin = () => {
    showToast("Please login or register to use your cart", "info");
    openLogin();
    return false;
  };

  const addToCart = (product) => {
    if (!isLoggedIn) return requireLogin();

    setItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: Number(product.price),
          image: product.imgUrl || product.image,
          quantity: 1,
        },
      ];
    });
    return true;
  };

  const decrementItem = (productId) => {
    if (!isLoggedIn) return requireLogin();

    setItems((prev) =>
      prev
        .map((item) => (item.id === productId ? { ...item, quantity: item.quantity - 1 } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId) => {
    if (!isLoggedIn) return requireLogin();
    setItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const value = {
    cartItems: items,
    totalQuantity,
    totalPrice,
    addToCart,
    decrementItem,
    removeFromCart,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside a <CartProvider>");
  }
  return context;
}
