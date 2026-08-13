import React, { createContext, useContext, useEffect, useState } from "react";
import { useToast } from "./ToastContext";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);
const STORAGE_KEY = "aushop_wishlist";

function loadWishlist() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveWishlist(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

// Wishlist is frontend-only (localStorage), same reasoning as CartContext —
// it's per-browser shopping state, not something that needs a database
// table. Login is still required to use it.
export function WishlistProvider({ children }) {
  const [items, setItems] = useState(loadWishlist);
  const { showToast } = useToast();
  const { isLoggedIn, openLogin } = useAuth();

  useEffect(() => {
    saveWishlist(items);
  }, [items]);

  const requireLogin = () => {
    showToast("Please login or register to use your wishlist", "info");
    openLogin();
    return false;
  };

  const isInWishlist = (productId) => items.some((item) => item.id === productId);

  const toggleWishlist = (product) => {
    if (!isLoggedIn) return requireLogin();

    setItems((prev) =>
      prev.some((item) => item.id === product.id)
        ? prev.filter((item) => item.id !== product.id)
        : [...prev, product]
    );
    return true;
  };

  const removeFromWishlist = (productId) => {
    if (!isLoggedIn) return requireLogin();
    setItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const value = {
    wishlistItems: items,
    isInWishlist,
    toggleWishlist,
    removeFromWishlist,
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used inside a <WishlistProvider>");
  }
  return context;
}
