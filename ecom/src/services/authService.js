// -----------------------------------------------------------------------
// Auth service — talks to the real backend (POST /api/auth/register,
// /api/auth/login, GET /api/auth/me). Stores/clears the JWT via apiClient.
// -----------------------------------------------------------------------

import { apiRequest, setToken, clearToken } from "../utils/apiClient";

export async function login({ email, password }) {
  const res = await apiRequest("/auth/login", {
    method: "POST",
    body: { email, password },
  });
  setToken(res.data.token);
  return res.data.user;
}

export async function register({ fullName, email, password }) {
  const res = await apiRequest("/auth/register", {
    method: "POST",
    body: { name: fullName, email, password },
  });
  setToken(res.data.token);
  return res.data.user;
}

// `credential` is the ID token handed back by Google's Sign in with Google
// button — works for both new signups and returning users (same endpoint).
export async function googleAuth(credential) {
  const res = await apiRequest("/auth/google", {
    method: "POST",
    body: { credential },
  });
  setToken(res.data.token);
  return res.data.user;
}

export async function getCurrentUser() {
  const res = await apiRequest("/auth/me", { auth: true });
  return res.data;
}

export function logout() {
  clearToken();
}

// Returns { emailed, resetToken }. When SMTP is configured on the backend
// the link is emailed and resetToken is null; otherwise (demo mode)
// resetToken comes back directly. See server/src/services/auth.service.js.
export async function forgotPassword(email) {
  const res = await apiRequest("/auth/forgot-password", {
    method: "POST",
    body: { email },
  });
  return { emailed: Boolean(res.data?.emailed), resetToken: res.data?.resetToken || null };
}

export async function resetPassword({ token, newPassword }) {
  await apiRequest("/auth/reset-password", {
    method: "POST",
    body: { token, newPassword },
  });
}
