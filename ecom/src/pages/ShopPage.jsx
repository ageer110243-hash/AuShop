import React, { useMemo } from "react";
import { FaTimes } from "react-icons/fa";
import ProductGrid from "../components/product/ProductGrid";
import RelatedProducts from "../components/product/RelatedProducts";
import SectionHeading from "../components/ui/SectionHeading";
import { useCategoryFilter } from "../hooks/useCategoryFilter";

export default function ShopPage() {
  const {
    products,
    activeCategory,
    activeParent,
    categoryTree,
    searchTerm,
    isLoading,
    setCategory,
    setSearch,
  } = useCategoryFilter();

  // The top-level category that "owns" whatever is currently active —
  // either the active category itself (if it IS top-level), or its parent
  // (if a subcategory is active). Used to decide which subcategory pill
  // row to show and which top-level pill to highlight.
  const ownerCategory = useMemo(() => {
    if (activeParent) return activeParent;
    return categoryTree.find((c) => c.children.some((sub) => sub.slug === activeCategory)) || null;
  }, [activeParent, categoryTree, activeCategory]);

  const topPills = [{ name: "All Products", slug: "all" }, ...categoryTree.map((c) => ({ name: c.name, slug: c.slug }))];

  return (
    <div className="w-full py-16 px-[4%] bg-surface-50 min-h-[70vh]">
      <div className="max-w-[1400px] mx-auto">
        <SectionHeading
          title={searchTerm ? `Search results for "${searchTerm}"` : "All Products"}
          subtitle={
            searchTerm
              ? `${products.length} product${products.length === 1 ? "" : "s"} found.`
              : "Browse our full collection of premium picks."
          }
        />

        {searchTerm && (
          <div className="flex justify-center mb-6">
            <button
              onClick={() => setSearch("")}
              className="flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-brand-500 bg-white border border-gray-200 hover:border-brand-500 rounded-pill px-4 py-2 transition-all duration-200"
            >
              <FaTimes className="text-[10px]" /> Clear search
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
          {topPills.map((pill) => (
            <button
              key={pill.slug}
              onClick={() => setCategory(pill.slug)}
              className={`px-6 py-2.5 rounded-pill text-sm font-bold transition-all duration-300 border ${
                (pill.slug === "all" ? activeCategory === "all" : ownerCategory?.slug === pill.slug)
                  ? "bg-brand-500 border-brand-500 text-white shadow-soft"
                  : "bg-white border-gray-200 text-gray-600 hover:border-brand-500 hover:text-brand-500"
              }`}
            >
              {pill.name}
            </button>
          ))}
        </div>

        {/* Subcategory pills — only shown once a category with
            subcategories is active (e.g. "Kids" -> Boys / Girls / ...) */}
        {ownerCategory && ownerCategory.children.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
            <button
              onClick={() => setCategory(ownerCategory.slug)}
              className={`px-4 py-1.5 rounded-pill text-xs font-bold transition-all duration-300 border ${
                activeCategory === ownerCategory.slug
                  ? "bg-ink-900 border-ink-900 text-white"
                  : "bg-white border-gray-200 text-gray-500 hover:border-ink-900 hover:text-ink-900"
              }`}
            >
              All {ownerCategory.name}
            </button>
            {ownerCategory.children.map((sub) => (
              <button
                key={sub.slug}
                onClick={() => setCategory(sub.slug)}
                className={`px-4 py-1.5 rounded-pill text-xs font-bold transition-all duration-300 border ${
                  activeCategory === sub.slug
                    ? "bg-ink-900 border-ink-900 text-white"
                    : "bg-white border-gray-200 text-gray-500 hover:border-ink-900 hover:text-ink-900"
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        )}

        {/* key forces a remount on filter change so the fade-in animation replays */}
        <div key={`${activeCategory}-${searchTerm}`} className="animate-fade-in">
          <ProductGrid products={products} isLoading={isLoading} />
        </div>

        {searchTerm && !isLoading && (
          <RelatedProducts
            currentProduct={products[0]}
            category={products[0]?.category || activeCategory}
            title={products.length === 0 ? "You Might Like These Instead" : "Related Products"}
          />
        )}
      </div>
    </div>
  );
}
