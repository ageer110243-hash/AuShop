import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getAllProducts } from "../api/productService";
import { getCategoryTree } from "../api/categoryService";

/**
 * Loads the product catalog and filters it by the `?category=` and
 * `?search=` query params (e.g. /shop?category=kids&search=shirt).
 * Filtering happens instantly in React state — no page reload, no
 * extra network request. Both filters combine (search looks only
 * inside the active category, "all" included).
 *
 * Category filtering is hierarchy-aware: picking a top-level category
 * (e.g. "kids") includes products from ALL of its subcategories too
 * ("kids-boys", "kids-girls", ...), not just products assigned directly
 * to "kids". Picking a subcategory itself narrows to just that one.
 *
 * Returns everything the Shop page / Navbar need: the filtered list,
 * the active category, the active search term, the category tree (for
 * rendering subcategory pills), and setters that update the URL (so
 * filters are shareable/bookmarkable).
 */
export function useCategoryFilter() {
  const [allProducts, setAllProducts] = useState([]);
  const [categoryTree, setCategoryTree] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategory = searchParams.get("category") || "all";
  const searchTerm = searchParams.get("search") || "";

  useEffect(() => {
    setIsLoading(true);
    Promise.all([getAllProducts(), getCategoryTree()]).then(([products, tree]) => {
      setAllProducts(products);
      setCategoryTree(tree);
      setIsLoading(false);
    });
  }, []);

  // The currently active top-level category (if activeCategory IS a
  // top-level slug) — used both for expanding the product filter and for
  // letting the Shop page render that category's subcategory pills.
  const activeParent = useMemo(
    () => categoryTree.find((c) => c.slug === activeCategory) || null,
    [categoryTree, activeCategory]
  );

  // Slugs that count as a match for the active filter: itself, plus every
  // subcategory underneath it if it's a top-level category.
  const matchingSlugs = useMemo(() => {
    if (activeCategory === "all") return null;
    if (activeParent) return [activeParent.slug, ...activeParent.children.map((c) => c.slug)];
    return [activeCategory];
  }, [activeCategory, activeParent]);

  // Flat slug -> category name lookup (includes subcategories), so the
  // search filter below can match a category name the same way the
  // navbar's live-search dropdown does (name OR description OR category).
  // Without this, a product could appear in the dropdown suggestions but
  // then vanish when the user clicks "See all results" — the two search
  // experiences must agree on what counts as a match.
  const categoryNameBySlug = useMemo(() => {
    const map = {};
    categoryTree.forEach((parent) => {
      map[parent.slug] = parent.name;
      parent.children.forEach((child) => {
        map[child.slug] = child.name;
      });
    });
    return map;
  }, [categoryTree]);

  const filteredProducts = useMemo(() => {
    let result = allProducts;

    if (matchingSlugs) {
      result = result.filter((product) => matchingSlugs.includes(product.category));
    }

    if (searchTerm.trim() !== "") {
      const query = searchTerm.trim().toLowerCase();
      result = result.filter((product) => {
        const categoryName = categoryNameBySlug[product.category] || "";
        return (
          product.name.toLowerCase().includes(query) ||
          (product.description || "").toLowerCase().includes(query) ||
          categoryName.toLowerCase().includes(query)
        );
      });
    }

    return result;
  }, [allProducts, matchingSlugs, searchTerm, categoryNameBySlug]);

  const setCategory = (slug) => {
    const next = new URLSearchParams(searchParams);
    if (!slug || slug === "all") {
      next.delete("category");
    } else {
      next.set("category", slug);
    }
    setSearchParams(next);
  };

  const setSearch = (term) => {
    const next = new URLSearchParams(searchParams);
    if (!term || term.trim() === "") {
      next.delete("search");
    } else {
      next.set("search", term.trim());
    }
    setSearchParams(next);
  };

  return {
    products: filteredProducts,
    activeCategory,
    activeParent,
    categoryTree,
    searchTerm,
    isLoading,
    setCategory,
    setSearch,
  };
}
