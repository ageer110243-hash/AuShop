import React from "react";

function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl sm:rounded-card p-3 sm:p-4 md:p-5 bg-white border border-gray-100 shadow-soft animate-pulse">
      <div className="w-full h-28 sm:h-40 md:h-52 rounded-xl sm:rounded-2xl bg-gray-100 mb-3 sm:mb-4" />
      <div className="h-2 sm:h-2.5 w-12 sm:w-16 bg-gray-100 rounded mb-1.5 sm:mb-2" />
      <div className="h-3 sm:h-4 w-3/4 bg-gray-200 rounded mb-2 sm:mb-3" />
      <div className="h-2.5 sm:h-3 w-16 sm:w-20 bg-gray-100 rounded mb-3 sm:mb-4" />
      <div className="flex items-center justify-between pt-2 sm:pt-2.5 border-t border-gray-100">
        <div className="h-4 sm:h-5 w-12 sm:w-16 bg-gray-200 rounded" />
        <div className="h-8 w-8 sm:h-10 sm:w-10 bg-gray-100 rounded-xl sm:rounded-2xl" />
      </div>
    </div>
  );
}

export default function ProductGridSkeleton({ count = 10 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6 lg:gap-8">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
