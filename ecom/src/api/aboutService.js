// -----------------------------------------------------------------------
// About page content service — talks to the real backend (GET/PUT
// /api/about). Powers the storefront's AboutPage AND the admin panel's
// About Page editor, so an admin edit shows up live on the storefront —
// nothing about this page is hardcoded anymore.
// -----------------------------------------------------------------------
import { apiRequest } from "../utils/apiClient";

export async function getAboutContent() {
  const res = await apiRequest("/about");
  return res.data;
}

export async function updateAboutContent(content) {
  const res = await apiRequest("/about", { method: "PUT", body: content, auth: true });
  return res.data;
}
