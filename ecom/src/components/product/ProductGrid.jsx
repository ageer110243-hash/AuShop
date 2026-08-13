import React from "react";
import ProductCard from "./ProductCard";
import ProductGridSkeleton from "./ProductGridSkeleton";

export default function ProductGrid({ products, isLoading = false }) {
  if (isLoading) {
    return <ProductGridSkeleton count={products?.length || 10} />;
  }

  if (!products || products.length === 0) {
    return (
      <p className="text-center text-gray-400 text-sm py-10">
        No products to show right now.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-6 lg:gap-8">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
