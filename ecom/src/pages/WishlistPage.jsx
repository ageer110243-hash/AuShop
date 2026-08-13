import React from "react";
import { FaHeart } from "react-icons/fa";
import { useWishlist } from "../context/WishlistContext";
import ProductGrid from "../components/product/ProductGrid";
import EmptyState from "../components/ui/EmptyState";
import Button from "../components/ui/Button";

export default function WishlistPage() {
  const { wishlistItems } = useWishlist();

  if (wishlistItems.length === 0) {
    return (
      <EmptyState
        icon={<FaHeart />}
        title="Your Wishlist is Empty!"
        description="Tap the heart icon on any product to save it here for later."
        actionLabel="Explore Products"
        actionTo="/shop"
      />
    );
  }

  return (
    <div className="w-full min-h-[75vh] py-16 px-[4%] bg-surface-50">
      <div className="max-w-[1400px] mx-auto">
        <div className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-6">
          <div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">My Saved Wishlist</h2>
            <p className="text-gray-500 text-sm mt-1">
              Your favorite picks from our premium collection ({wishlistItems.length} items).
            </p>
          </div>
          <Button to="/shop" variant="outline">
            ← Continue Shopping
          </Button>
        </div>

        <ProductGrid products={wishlistItems} />
      </div>
    </div>
  );
}
