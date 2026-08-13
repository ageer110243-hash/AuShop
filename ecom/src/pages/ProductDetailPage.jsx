import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProductById } from "../api/productService";
import { getProductReviews, submitReview } from "../services/reviewService";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";
import { formatCurrency } from "../utils/formatCurrency";
import Button from "../components/ui/Button";
import RelatedProducts from "../components/product/RelatedProducts";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();
  const { isLoggedIn, openLogin } = useAuth();

  const [product, setProduct] = useState(undefined); // undefined = loading, null = not found
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ comment: "", rating: 5 });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    getProductById(id).then(setProduct);
  }, [id]);

  useEffect(() => {
    setReviewsLoading(true);
    getProductReviews(id)
      .then(setReviews)
      .catch(() => setReviews([]))
      .finally(() => setReviewsLoading(false));
  }, [id]);

  if (product === undefined) {
    return <div className="min-h-[60vh] flex items-center justify-center text-gray-400">Loading...</div>;
  }

  if (product === null) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-black text-gray-800 mb-2">Product Not Found</h2>
        <p className="text-gray-500 mb-6">The product you're looking for doesn't exist.</p>
        <Button onClick={() => navigate("/shop")}>Go Back to Shop</Button>
      </div>
    );
  }

  const wishlisted = isInWishlist(product.id);
  const inStock = Number(product.stock) > 0;

  // Real average from actual reviews, instead of a hardcoded number
  const averageRating = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : (product.rating || 0).toFixed(1);

  const handleAddToCart = () => {
    if (!inStock) return;
    const added = addToCart(product);
    if (added) showToast(`"${product.name}" added to cart!`, "success");
  };

  const handleWishlistToggle = () => {
    const wasWishlisted = wishlisted;
    const succeeded = toggleWishlist(product);
    if (succeeded) {
      showToast(
        wasWishlisted ? `"${product.name}" removed from wishlist` : `"${product.name}" added to wishlist!`,
        wasWishlisted ? "info" : "wishlist"
      );
    }
  };

  const handleAddReview = async (event) => {
    event.preventDefault();

    if (!isLoggedIn) {
      showToast("Please login to leave a review", "info");
      openLogin();
      return;
    }
    if (!reviewForm.comment.trim()) return;

    setIsSubmitting(true);
    try {
      await submitReview(product.id, reviewForm.rating, reviewForm.comment.trim());
      const updated = await getProductReviews(id);
      setReviews(updated);
      setReviewForm({ comment: "", rating: 5 });
      showToast("Thank you! Your review has been posted.", "success");
    } catch (err) {
      // e.g. "You have already reviewed this product" — the backend enforces one review per user
      showToast(err.message || "Could not submit your review", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-2 text-sm font-bold text-gray-600 hover:text-brand-500 transition duration-200"
      >
        ← Back to Products
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white p-6 md:p-8 rounded-card border border-gray-100 shadow-soft">
        <div className="w-full h-80 bg-surface-50 rounded-card p-6 flex items-center justify-center overflow-hidden border border-gray-100 relative group">
          <img
            src={product.imgUrl}
            alt={product.name}
            className={`max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105 ${!inStock ? "opacity-50 grayscale" : ""}`}
            onError={(e) => {
              e.target.src = `https://placehold.co/500x500/ffffff/a30014?text=${encodeURIComponent(product.name)}`;
            }}
          />
          <span className="absolute top-4 left-4 bg-brand-50 text-brand-500 text-[10px] font-black px-3.5 py-1.5 rounded-pill tracking-wider uppercase">
            New
          </span>
          {/* Stock status badge — driven by the real `stock` value from the backend */}
          <span
            className={`absolute top-4 right-4 text-[10px] font-black px-3.5 py-1.5 rounded-pill tracking-wider uppercase ${
              inStock ? "bg-green-50 text-green-600" : "bg-red-50 text-red-500"
            }`}
          >
            {inStock ? "In Stock" : "Sold Out"}
          </span>
        </div>

        <div className="flex flex-col justify-between">
          <div>
            <span className="text-[10px] tracking-widest text-gray-400 font-extrabold uppercase block mb-2">
              {product.category || "Collection"}
            </span>
            <h1 className="text-2xl md:text-3xl font-black text-gray-900 mb-3">{product.name}</h1>

            <div className="flex items-center gap-2 mb-4">
              <div className="flex text-amber-400">{"★".repeat(Math.round(averageRating))}{"☆".repeat(5 - Math.round(averageRating))}</div>
              <span className="text-xs font-bold text-gray-500">
                ({averageRating} / {reviews.length} review{reviews.length === 1 ? "" : "s"})
              </span>
            </div>

            <div className="text-3xl font-black text-brand-500 mb-2 tracking-tight">
              {formatCurrency(product.price)}
            </div>

            <p className={`text-xs font-bold mb-5 ${inStock ? "text-green-600" : "text-red-500"}`}>
              {inStock ? `${product.stock} left in stock` : "Currently unavailable"}
            </p>

            <p className="text-gray-600 text-sm leading-relaxed mb-6 border-t border-b border-gray-100 py-4">
              {product.description ||
                "High-quality premium product crafted with care to ensure long-lasting performance. Ideal for everyday use."}
            </p>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button variant="primary" className="flex-1 disabled:opacity-50 disabled:cursor-not-allowed" onClick={handleAddToCart} disabled={!inStock}>
              {inStock ? "Add to Cart" : "Sold Out"}
            </Button>
            <Button variant="outline" className="px-4" onClick={handleWishlistToggle} aria-label="Toggle wishlist">
              {wishlisted ? "♥" : "♡"}
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-10 bg-white p-6 md:p-8 rounded-card border border-gray-100 shadow-soft">
        <h2 className="text-xl font-black text-gray-900 mb-6">Customer Reviews & Ratings</h2>

        <form onSubmit={handleAddReview} className="bg-surface-50 p-5 rounded-2xl mb-8 border border-gray-100">
          <h3 className="font-bold text-gray-800 text-sm mb-4">
            {isLoggedIn ? "Leave a Review" : "Login to leave a review"}
          </h3>
          <div className="mb-4">
            <select
              value={reviewForm.rating}
              onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
              className="w-full md:w-56 p-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-brand-500"
            >
              {[5, 4, 3, 2, 1].map((star) => (
                <option key={star} value={star}>
                  {"⭐".repeat(star)} ({star} Stars)
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows="3"
            placeholder="Write your review or comment about this product..."
            value={reviewForm.comment}
            onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
            className="w-full p-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-brand-500 mb-4"
            required
          />
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Submit Review"}
          </Button>
        </form>

        <div className="space-y-4">
          {reviewsLoading && <p className="text-sm text-gray-400 text-center py-6">Loading reviews...</p>}

          {!reviewsLoading && reviews.length === 0 && (
            <p className="text-sm text-gray-400 text-center py-6">No reviews yet — be the first to review this product!</p>
          )}

          {reviews.map((review) => (
            <div key={review.id} className="p-4 border border-gray-100 rounded-2xl bg-white">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-black text-sm text-gray-800">{review.user_name}</span>
                  <span className="text-[10px] text-gray-400 font-semibold">
                    • {new Date(review.created_at).toLocaleDateString()}
                  </span>
                </div>
                <span className="text-amber-400 text-xs font-bold">{"⭐".repeat(review.rating)}</span>
              </div>
              <p className="text-gray-600 text-xs leading-relaxed">{review.comment}</p>
              {review.admin_reply && (
                <div className="mt-3 pl-3 border-l-2 border-brand-200 bg-brand-50/60 rounded-r-xl p-3">
                  <p className="text-[10px] font-black text-brand-500 uppercase tracking-wide mb-1">
                    Reply from AU.SHOP
                  </p>
                  <p className="text-gray-600 text-xs leading-relaxed">{review.admin_reply}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <RelatedProducts currentProduct={product} />
    </div>
  );
}
