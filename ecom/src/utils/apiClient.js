// -----------------------------------------------------------------------
// apiClient — the ONE place that knows how to talk to the real backend
// (http://localhost:5000/api by default, see VITE_API_URL in .env).
//
// - Reads/writes the JWT in localStorage so any file (auth, cart,
//   wishlist, admin pages) can make authenticated requests without
//   needing access to React context.
// - Every backend response follows { success, message, data } — this
//   unwraps that shape and throws a normal Error with the backend's
//   message on failure, so callers can just `.catch((err) => ...)`.
// -----------------------------------------------------------------------

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const SERVER_ORIGIN = BASE_URL.replace(/\/api\/?$/, ""); // strip the trailing /api
const TOKEN_KEY = "aushop_token";

// -----------------------------------------------------------------------
// Product/category images come back from the backend as a RELATIVE path,
// e.g. "/uploads/products/product-1.png". That path only exists on the
// BACKEND server (localhost:5000) — used directly as an <img src>, the
// browser resolves it against the FRONTEND's own origin (localhost:5173)
// instead, which is why images looked broken. This turns any relative
// "/uploads/..." path into a full URL pointing at the backend; a path
// that's already a full http(s) URL (or empty) is returned unchanged.
// -----------------------------------------------------------------------
export function getImageUrl(path) {
  if (!path) return path;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SERVER_ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`;
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export async function apiRequest(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };

  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    // Network-level failure (server down, wrong URL, CORS, etc.)
    throw new Error("Could not reach the server. Is the backend running?");
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // no JSON body (e.g. 204) — leave payload null
  }

  if (!response.ok) {
    throw new Error(payload?.message || `Request failed (${response.status})`);
  }

  return payload;
}

// Like apiRequest, but sends multipart/form-data — used when the admin
// panel uploads an actual image file (products, categories). Don't set a
// Content-Type header here: the browser has to generate one itself with
// the multipart boundary, so fetch is left to do it on its own.
export async function apiUpload(path, formData, { method = "POST" } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, { method, headers, body: formData });
  } catch (err) {
    throw new Error("Could not reach the server. Is the backend running?");
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // no JSON body — leave payload null
  }

  if (!response.ok) {
    throw new Error(payload?.message || `Request failed (${response.status})`);
  }

  return payload;
}

export function isLoggedIn() {
  return Boolean(getToken());
}
