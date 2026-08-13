// -----------------------------------------------------------------------
// Category service — talks to the real backend (GET /api/categories).
// Used by the storefront (CategoryShowcase, ShopPage) so category names,
// slugs, and images all come from MySQL instead of the old hardcoded
// `src/data/categories.js` file.
// -----------------------------------------------------------------------

import { apiRequest, getImageUrl } from "../utils/apiClient";

// A handful of nice background tints to cycle through for the homepage
// category cards — the backend doesn't store a color, so this just keeps
// the existing "colorful card" look no matter how many categories exist.
const CARD_COLORS = ["bg-[#71b6e9]", "bg-[#f5e59f]", "bg-[#db8c95]", "bg-[#a8d5ba]", "bg-[#d4b8f0]", "bg-[#f0c39e]"];

function normalize(c, index) {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    parent_id: c.parent_id || null,
    path: `/shop?category=${c.slug}`,
    bgClass: CARD_COLORS[index % CARD_COLORS.length],
    image: getImageUrl(c.image_url),
  };
}

export async function getCategories() {
  const res = await apiRequest("/categories");
  return res.data.map(normalize);
}

// Groups the flat category list into { ...category, children: [...] } —
// handy anywhere a nested "Category > Subcategory" display is useful
// (nav menus, filter sidebars). Top-level categories only in the returned
// array; each one carries its own subcategories.
export async function getCategoryTree() {
  const categories = await getCategories();
  const topLevel = categories.filter((c) => !c.parent_id);
  return topLevel.map((parent) => ({
    ...parent,
    children: categories.filter((c) => c.parent_id === parent.id),
  }));
}
