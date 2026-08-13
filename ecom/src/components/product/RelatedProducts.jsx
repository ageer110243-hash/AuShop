import React, { useEffect, useState } from "react";
import { getAllProducts } from "../../api/productService";
import ProductGrid from "./ProductGrid";
import ProductGridSkeleton from "./ProductGridSkeleton";

/**
 * Shows at least `minCount` related products for the given product/category.
 * Same-category products come first; if there aren't enough, other
 * products are used to fill the row so the section is never sparse.
 */
export default function RelatedProducts({ currentProduct, category, minCount = 4, title = "Related Products" }) {
  const [allProducts, setAllProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getAllProducts().then((data) => {
      setAllProducts(data);
      setIsLoading(false);
    });
  }, []);

  const targetCategory = category || currentProduct?.category;
  const excludeId = currentProduct?.id;

  const sameCategory = allProducts.filter(
    (p) => p.category === targetCategory && p.id !== excludeId
  );

  let related = sameCategory;
  if (related.length < minCount) {
    const fillers = allProducts.filter(
      (p) => p.id !== excludeId && !related.some((r) => r.id === p.id)
    );
    related = [...related, ...fillers].slice(0, Math.max(minCount, related.length));
  }
  related = related.slice(0, Math.max(minCount, 5));

  if (!isLoading && related.length === 0) return null;

  return (
    <div className="mt-10">
      <h2 className="text-xl font-black text-gray-900 mb-6">{title}</h2>
      {isLoading ? <ProductGridSkeleton count={minCount} /> : <ProductGrid products={related} />}
    </div>
  );
}
