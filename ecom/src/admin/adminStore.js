import { apiRequest, apiUpload } from "../utils/apiClient";

// -----------------------------------------------------------------------
// Admin data layer.
//
// Products are NOT handled here — they live in `src/api/productService.js`,
// the same file the storefront uses, so admin changes show up live on
// the shop.
//
// EVERYTHING here talks to the real backend now — Categories, Orders,
// Customers, Analytics, Reviews, Settings, and Messages. Nothing in the
// admin panel is demo/dummy/localStorage data anymore (the only
// intentionally frontend-only, per-browser state in the whole app is the
// customer-facing Cart and Wishlist — see CartContext/WishlistContext).
// -----------------------------------------------------------------------

// ---------------- Categories (real backend) ----------------

export async function getAdminCategories() {
  const res = await apiRequest("/categories");
  return res.data.map((c) => ({ id: c.id, name: c.name, slug: c.slug, image_url: c.image_url, parent_id: c.parent_id || null }));
}

export async function saveAdminCategory(category, originalSlug) {
  if (originalSlug) {
    const existing = (await getAdminCategories()).find((c) => c.slug === originalSlug);
    if (category.imageFile) {
      const fd = new FormData();
      fd.append("name", category.name);
      fd.append("slug", category.slug);
      fd.append("image", category.imageFile);
      fd.append("parent_id", category.parent_id || "");
      await apiUpload(`/categories/${existing.id}`, fd, { method: "PUT" });
    } else {
      await apiRequest(`/categories/${existing.id}`, {
        method: "PUT",
        auth: true,
        body: {
          name: category.name,
          slug: category.slug,
          image_url: existing.image_url || null,
          parent_id: category.parent_id || null,
        },
      });
    }
  } else if (category.imageFile) {
    const fd = new FormData();
    fd.append("name", category.name);
    fd.append("slug", category.slug);
    fd.append("image", category.imageFile);
    fd.append("parent_id", category.parent_id || "");
    await apiUpload("/categories", fd, { method: "POST" });
  } else {
    await apiRequest("/categories", {
      method: "POST",
      auth: true,
      body: { name: category.name, slug: category.slug, image_url: null, parent_id: category.parent_id || null },
    });
  }
  return getAdminCategories();
}

export async function deleteAdminCategory(slug) {
  const existing = (await getAdminCategories()).find((c) => c.slug === slug);
  if (existing) {
    await apiRequest(`/categories/${existing.id}`, { method: "DELETE", auth: true });
  }
  return getAdminCategories();
}

// ---------------- Settings (real backend) ----------------
// GET/PUT /api/settings — single admin_settings row in MySQL. Each tab on
// the Settings page (Store/Profile/Notifications/Theme) saves its own
// section independently via PUT /api/settings/:section.

export async function getAdminSettings() {
  const res = await apiRequest("/settings", { auth: true });
  return res.data;
}

export async function saveAdminSettings(section, values) {
  const res = await apiRequest(`/settings/${section}`, {
    method: "PUT",
    auth: true,
    body: values,
  });
  return res.data;
}

// ---------------- Orders (real backend) ----------------
// Admin-only: GET /api/orders returns every order, joined with the
// customer's name/email and a total items_count per order.

export async function getAdminOrders() {
  const res = await apiRequest("/orders", { auth: true });
  return res.data;
}

// ---------------- Customers (real backend) ----------------
// There's no dedicated "customers with stats" endpoint, so we fetch the
// real user list and the real order list and join them client-side —
// order count / total spent per customer are computed from actual orders,
// not made up.

export async function getAdminCustomers() {
  const [usersRes, orders] = await Promise.all([
    apiRequest("/users", { auth: true }),
    getAdminOrders(),
  ]);

  const customers = usersRes.data.filter((u) => u.role === "customer");

  return customers.map((c) => {
    const customerOrders = orders.filter((o) => o.user_id === c.id);
    const totalSpent = customerOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);
    return {
      id: c.id,
      name: c.name,
      email: c.email,
      orders: customerOrders.length,
      totalSpent,
      status: customerOrders.length > 0 ? "Active" : "Inactive",
      joined: new Date(c.created_at).toLocaleDateString(),
    };
  });
}

// ---------------- Users & Admins (real backend) ----------------
// Powers the admin Users page — lists every account (admins + customers)
// and lets an admin create a new admin or a new customer/user account
// directly, or remove an account.

export async function getAdminAccounts() {
  const res = await apiRequest("/users", { auth: true });
  return res.data;
}

export async function createAdminAccount({ name, email, password, role, phone }) {
  const res = await apiRequest("/users", {
    method: "POST",
    auth: true,
    body: { name, email, password, role, phone: phone || null },
  });
  return res.data;
}

export async function deleteAdminAccount(userId) {
  await apiRequest(`/users/${userId}`, { method: "DELETE", auth: true });
}

// ---------------- Analytics (derived from real backend data) ----------------
// Async because it pulls real users + orders from the backend, plus the
// live product count passed in from productService.

export async function getAnalyticsData(productsCount) {
  const [usersRes, orders] = await Promise.all([
    apiRequest("/users", { auth: true }),
    getAdminOrders(),
  ]);

  const customersCount = usersRes.data.filter((u) => u.role === "customer").length;

  // Cancelled orders don't count as revenue.
  const revenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.total_amount), 0);

  const productsSold = orders.reduce((sum, o) => sum + Number(o.items_count || 0), 0);

  // Group real orders by month for the last 6 months (oldest → newest).
  const now = new Date();
  const monthlySales = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    const label = d.toLocaleString("default", { month: "short" });
    const value = orders
      .filter((o) => {
        const od = new Date(o.created_at);
        return od.getFullYear() === d.getFullYear() && od.getMonth() === d.getMonth() && o.status !== "cancelled";
      })
      .reduce((sum, o) => sum + Number(o.total_amount), 0);
    return { month: label, value: Math.round(value) };
  });

  const recentActivity = orders.slice(0, 6).map((o) => ({
    id: o.id,
    text: `${o.customer_name} placed order #${o.id} (${formatMoney(o.total_amount)})`,
    date: new Date(o.created_at).toLocaleDateString(),
  }));

  return {
    revenue,
    ordersCount: orders.length,
    customersCount,
    productsSold,
    productsCount: productsCount ?? 0,
    monthlySales,
    recentActivity,
  };
}

function formatMoney(value) {
  return `$${Number(value).toFixed(2)}`;
}

// -----------------------------------------------------------------------
// Reviews (admin moderation) — list every review site-wide, reply to one,
// or delete one. Talks to the real backend (GET/PUT/DELETE /api/reviews).
// -----------------------------------------------------------------------
export async function getAdminReviews() {
  const res = await apiRequest("/reviews", { auth: true });
  return res.data;
}

export async function replyToReview(reviewId, reply) {
  const res = await apiRequest(`/reviews/${reviewId}/reply`, {
    method: "PUT",
    auth: true,
    body: { reply },
  });
  return res.data;
}

export async function deleteAdminReview(reviewId) {
  await apiRequest(`/reviews/${reviewId}`, { method: "DELETE", auth: true });
}

// -----------------------------------------------------------------------
// Contact Messages (admin) — submissions from the storefront's Contact Us
// form. Talks to the real backend (GET/PATCH/DELETE /api/contact).
// -----------------------------------------------------------------------
export async function getAdminMessages() {
  const res = await apiRequest("/contact", { auth: true });
  return res.data;
}

export async function markMessageAsRead(messageId) {
  const res = await apiRequest(`/contact/${messageId}/read`, { method: "PATCH", auth: true });
  return res.data;
}

export async function deleteAdminMessage(messageId) {
  await apiRequest(`/contact/${messageId}`, { method: "DELETE", auth: true });
}
