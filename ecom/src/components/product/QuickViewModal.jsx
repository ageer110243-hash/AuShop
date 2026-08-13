import React from "react";
import { useNavigate } from "react-router-dom";
import { FaHeart, FaShoppingBag } from "react-icons/fa";
import { useQuickView } from "../../context/QuickViewContext";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useToast } from "../../context/ToastContext";
import { formatCurrency } from "../../utils/formatCurrency";
import Modal from "../ui/Modal";
import StarRating from "../ui/StarRating";

export default function QuickViewModal() {
  const { quickViewProduct, closeQuickView } = useQuickView();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const product = quickViewProduct;
  const inStock = product ? Number(product.stock) > 0 : false;

  const handleAddToCart = () => {
    if (!inStock) return;
    const added = addToCart(product);
    if (added) {
      showToast(`"${product.name}" added to cart!`, "success");
      closeQuickView();
    }
  };

  const handleWishlistToggle = () => {
    const wasWishlisted = isInWishlist(product.id);
    const succeeded = toggleWishlist(product);
    if (succeeded) {
      showToast(
        wasWishlisted ? `"${product.name}" removed from wishlist` : `"${product.name}" added to wishlist!`,
        wasWishlisted ? "info" : "wishlist"
      );
    }
  };

  const handleViewFullDetails = () => {
    closeQuickView();
    navigate(`/product/${product.id}`);
  };

  return (
    <Modal isOpen={Boolean(product)} onClose={closeQuickView} maxWidthClass="max-w-2xl">
      {product && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
          <div className="bg-gray-50 flex items-center justify-center p-10 sm:rounded-l-card relative">
            <img
              src={product.imgUrl}
              alt={product.name}
              className={`max-h-64 w-full object-contain ${!inStock ? "opacity-40 grayscale" : ""}`}
              onError={(e) => {
                e.target.src = `https://placehold.co/500x500/ffffff/a30014?text=${encodeURIComponent(product.name)}`;
              }}
            />
            {!inStock && (
              <span className="absolute top-1/2 -translate-y-1/2 left-0 right-0 text-center text-xs font-black text-white bg-gray-900/85 py-2 uppercase tracking-widest">
                Sold Out
              </span>
            )}
          </div>

          <div className="p-8 flex flex-col">
            <span className="text-[9px] tracking-widest text-gray-400 font-extrabold uppercase mb-1">
              {product.category || "Collection"}
            </span>
            <h2 className="text-xl font-black text-gray-900 mb-2">{product.name}</h2>

            <div className="flex items-center gap-2 mb-2">
              <StarRating value={product.rating || 0} />
              <span className="text-xs font-bold text-gray-500">({(product.rating || 0).toFixed(1)})</span>
            </div>

            <p className={`text-xs font-bold mb-4 ${inStock ? "text-green-600" : "text-red-500"}`}>
              {inStock ? `${product.stock} in stock` : "Currently unavailable"}
            </p>

            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl font-black text-brand-500">{formatCurrency(product.price)}</span>
              {product.oldPrice && (
                <span className="text-sm text-gray-400 line-through font-semibold">
                  {formatCurrency(product.oldPrice)}
                </span>
              )}
            </div>

            <div className="mt-auto flex flex-col gap-3">
              <button
                onClick={handleAddToCart}
                disabled={!inStock}
                className={`w-full flex items-center justify-center gap-2 font-bold rounded-pill py-3 text-sm shadow-soft transition-all duration-300 ${
                  inStock
                    ? "bg-brand-500 hover:bg-brand-600 text-white hover:shadow-lift active:scale-95"
                    : "bg-gray-100 text-gray-400 cursor-not-allowed"
                }`}
              >
                <FaShoppingBag /> {inStock ? "Add to Cart" : "Sold Out"}
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleWishlistToggle}
                  className="flex-1 flex items-center justify-center gap-2 border border-gray-200 hover:border-brand-500 text-gray-700 hover:text-brand-500 font-bold rounded-pill py-2.5 text-sm transition-all duration-300"
                >
                  <FaHeart className={isInWishlist(product.id) ? "text-brand-500" : ""} />
                  Wishlist
                </button>
                <button
                  onClick={handleViewFullDetails}
                  className="flex-1 text-gray-500 hover:text-brand-500 font-bold text-sm underline underline-offset-4 transition-colors duration-200"
                >
                  Full details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
