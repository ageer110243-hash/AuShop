import React from "react";
import { useNavigate } from "react-router-dom";
import { FaHeart, FaShoppingBag, FaEye } from "react-icons/fa";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { useToast } from "../../context/ToastContext";
import { useQuickView } from "../../context/QuickViewContext";
import { formatCurrency } from "../../utils/formatCurrency";
import StarRating from "../ui/StarRating";

export default function ProductCard({ product }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();
  const { openQuickView } = useQuickView();

  if (!product) return null;

  // Real average rating from the backend (computed from actual customer
  // reviews — see server/src/models/product.model.js recalculateRating).
  // A brand-new product with no reviews yet has rating 0, which we show
  // as "No ratings yet" instead of faking a number.
  const displayRating = Number(product.rating) || 0;
  const hasRatings = displayRating > 0;

  const wishlisted = isInWishlist(product.id);
  const inStock = Number(product.stock) > 0;
  const hasDiscount = Boolean(product.oldPrice && product.oldPrice > product.price);
  const discountPercent = hasDiscount
    ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
    : 0;

  const goToProductDetails = () => navigate(`/product/${product.id}`);

  const handleAddToCart = (event) => {
    event.stopPropagation();
    if (!inStock) return;
    const added = addToCart(product);
    if (added) showToast(`"${product.name}" added to cart!`, "success");
  };

  const handleQuickView = (event) => {
    event.stopPropagation();
    openQuickView(product);
  };

  const handleWishlistToggle = (event) => {
    event.stopPropagation();
    const wasWishlisted = wishlisted;
    const succeeded = toggleWishlist(product);
    if (succeeded) {
      showToast(
        wasWishlisted ? `"${product.name}" removed from wishlist` : `"${product.name}" added to wishlist!`,
        wasWishlisted ? "info" : "wishlist"
      );
    }
  };

  return (
    <div
      onClick={goToProductDetails}
      className="group relative border border-gray-200 rounded-2xl sm:rounded-card p-3 sm:p-4 md:p-5 bg-white flex flex-col justify-between overflow-hidden shadow-soft hover:shadow-lift hover:-translate-y-1.5 transition-all duration-300 cursor-pointer"
    >
      {/* Badges row */}
      <div className="absolute top-2.5 left-2.5 right-2.5 sm:top-4 sm:left-4 sm:right-4 flex items-center justify-between z-10">
        <span
          className={`text-[8px] sm:text-[10px] font-black px-2 py-1 sm:px-3 sm:py-1.5 rounded-pill tracking-wider uppercase ${
            hasDiscount ? "bg-brand-500 text-white" : "bg-brand-50 text-brand-500"
          }`}
        >
          {hasDiscount ? `-${discountPercent}%` : "New"}
        </span>
        <button
          onClick={handleWishlistToggle}
          className="p-1.5 sm:p-2.5 bg-white rounded-full shadow-md hover:scale-110 active:scale-95 transition-all duration-300 border border-gray-50 text-gray-800 hover:text-brand-500"
          aria-label="Toggle wishlist"
        >
          <FaHeart className={`text-xs sm:text-sm ${wishlisted ? "text-brand-500" : "text-gray-300"}`} />
        </button>
      </div>

      {/* Image */}
      <div className="relative w-full h-28 sm:h-40 md:h-52 flex items-center justify-center my-1 sm:my-2 overflow-hidden rounded-xl sm:rounded-2xl bg-gray-50 group-hover:bg-gray-100 transition-colors duration-300">
        <img
          src={product.imgUrl}
          alt={product.name}
          className={`h-full w-full object-contain scale-100 group-hover:scale-110 transition-transform duration-500 ${!inStock ? "opacity-40 grayscale" : ""}`}
          onError={(e) => {
            e.target.src = `https://placehold.co/500x500/ffffff/a30014?text=${encodeURIComponent(
              product.name || "Product"
            )}`;
          }}
        />

        {!inStock && (
          <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[10px] sm:text-xs font-black text-white bg-gray-900/85 py-1.5 uppercase tracking-widest">
            Sold Out
          </span>
        )}

        <button
          onClick={handleQuickView}
          className="hidden sm:flex absolute bottom-3 left-1/2 -translate-x-1/2 items-center gap-1.5 bg-white/95 text-gray-800 text-[11px] font-bold px-4 py-2 rounded-pill shadow-lift opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:bg-gray-900 hover:text-white"
        >
          <FaEye className="text-xs" /> Quick View
        </button>
      </div>

      {/* Details */}
      <div className="px-0.5 sm:px-1 mt-1 sm:mt-1.5">
        <span className="text-[7px] sm:text-[9px] tracking-widest text-gray-400 font-extrabold uppercase mb-0.5 sm:mb-1 block">
          {product.category || "Collection"}
        </span>
        <h3 className="font-black text-gray-900 text-xs sm:text-[15px] group-hover:text-brand-500 transition-colors duration-200 truncate mb-0.5 sm:mb-1">
          {product.name}
        </h3>

        <div className="flex items-center gap-1 mb-2 sm:mb-3">
          <StarRating value={displayRating} size="text-[10px] sm:text-sm" />
          <span className="text-[9px] sm:text-[11px] font-black text-gray-500 ml-1">
            {hasRatings ? `(${displayRating.toFixed(1)})` : "No ratings yet"}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-gray-100">
          <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
            <span className="text-xl font-black text-brand-500 tracking-tight">
              {formatCurrency(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-gray-400 line-through font-semibold">
                {formatCurrency(product.oldPrice)}
              </span>
            )}
          </span>
          <button
            onClick={handleAddToCart}
            disabled={!inStock}
            className={`shrink-0 p-3 rounded-2xl shadow-soft transition-all duration-300 ${
              inStock
                ? "bg-brand-500 text-white hover:bg-brand-600 active:scale-95"
                : "bg-gray-100 text-gray-300 cursor-not-allowed"
            }`}
            title={inStock ? "Add to cart" : "Sold out"}
            aria-label={inStock ? "Add to cart" : "Sold out"}
          >
            <FaShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
