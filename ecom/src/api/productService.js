// -----------------------------------------------------------------------
// Product service — talks to the real backend (GET/POST/PUT/DELETE
// /api/products, /api/categories). This is the ONLY file the rest of the
// app touches for product data, so every other component keeps working
// unchanged — they just get real data from MySQL instead of mock data.
//
// The backend returns snake_case fields (image_url, old_price,
// category_slug...). The rest of this app was built around a simpler
// shape (imgUrl, oldPrice, category...), so `normalize()` below adapts
// every response once, in one place.
// -----------------------------------------------------------------------

import { apiRequest, apiUpload, getImageUrl } from "../utils/apiClient";

function normalize(p) {
  return {
    id: p.id,
    name: p.name,
    description: p.description || "",
    price: Number(p.price),
    oldPrice: p.old_price ? Number(p.old_price) : undefined,
    rating: Number(p.rating) || 0,
    imgUrl: getImageUrl(p.image_url),
    category: p.category_slug,
    category_id: p.category_id,
    stock: p.stock,
    featured: Boolean(p.featured),
  };
}

// ---------------- Read (used by the storefront) ----------------

export async function getAllProducts(filters = {}) {
  const params = new URLSearchParams();
  if (filters.category && filters.category !== "all") params.set("category", filters.category);
  if (filters.search) params.set("search", filters.search);
  if (filters.featured !== undefined) params.set("featured", String(filters.featured));

  const qs = params.toString();
  const res = await apiRequest(`/products${qs ? `?${qs}` : ""}`);
  return res.data.map(normalize);
}

export async function getProductById(id) {
  try {
    const res = await apiRequest(`/products/${id}`);
    return normalize(res.data);
  } catch {
    return null; // ProductDetailPage treats null as "not found"
  }
}

export async function getRelatedProducts(id, limit = 4) {
  const res = await apiRequest(`/products/${id}/related?limit=${limit}`);
  return res.data.map(normalize);
}

// ---------------- Write (used by the Admin Panel) ----------------
// `product.category` must already be a category_id (numeric) by the time
// it reaches here — the admin Products page resolves the slug picked in
// the form to a real category_id before calling these.

// Builds the multipart payload for a real uploaded image file — every
// other field goes in as text, and multer/express turns it back into
// req.body on the backend.
function buildFormData(product) {
  const fd = new FormData();
  fd.append("name", product.name);
  fd.append("price", product.price);
  if (product.oldPrice) fd.append("old_price", product.oldPrice);
  fd.append("category_id", product.category_id);
  fd.append("stock", product.stock);
  // Only send "featured" when true — an omitted field reads back as
  // false, whereas the *string* "false" would (wrongly) be truthy once
  // the backend does Boolean(req.body.featured).
  if (product.featured) fd.append("featured", "true");
  fd.append("image", product.imageFile); // the actual file — multer picks this up
  return fd;
}

export async function addProduct(product) {
  if (product.imageFile) {
    await apiUpload("/products", buildFormData(product), { method: "POST" });
  } else {
    await apiRequest("/products", {
      method: "POST",
      auth: true,
      body: {
        name: product.name,
        price: product.price,
        old_price: product.oldPrice || null,
        category_id: product.category_id,
        stock: product.stock,
        image_url: product.imgUrl || null,
        featured: product.featured,
      },
    });
  }
  return getAllProducts();
}

export async function updateProduct(product) {
  if (product.imageFile) {
    await apiUpload(`/products/${product.id}`, buildFormData(product), { method: "PUT" });
  } else {
    await apiRequest(`/products/${product.id}`, {
      method: "PUT",
      auth: true,
      body: {
        name: product.name,
        price: product.price,
        old_price: product.oldPrice || null,
        category_id: product.category_id,
        stock: product.stock,
        image_url: product.imgUrl || null,
        featured: product.featured,
      },
    });
  }
  return getAllProducts();
}

export async function deleteProduct(id) {
  await apiRequest(`/products/${id}`, { method: "DELETE", auth: true });
  return getAllProducts();
}

export async function toggleProductFeatured(id) {
  const list = await getAllProducts();
  const product = list.find((p) => p.id === id);
  if (!product) return list;
  await apiRequest(`/products/${id}`, {
    method: "PUT",
    auth: true,
    body: {
      name: product.name,
      price: product.price,
      old_price: product.oldPrice || null,
      category_id: product.category_id,
      stock: product.stock,
      image_url: product.imgUrl || null,
      featured: !product.featured,
    },
  });
  return getAllProducts();
}
