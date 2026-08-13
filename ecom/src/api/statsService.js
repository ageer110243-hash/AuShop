// -----------------------------------------------------------------------
// Live site stats — talks to the real backend (GET /api/stats). Powers
// the "Happy Customers / Products Curated / ..." numbers on the About Us
// page. These are computed straight from real data (no admin editing) and
// grow on their own as customers, products, and orders are added.
// -----------------------------------------------------------------------
import { apiRequest } from "../utils/apiClient";

export async function getPublicStats() {
  const res = await apiRequest("/stats");
  return res.data.stats;
}
