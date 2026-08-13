import { apiRequest } from "../utils/apiClient";

// items: [{ product_id, quantity }, ...] — same shape the order endpoint
// takes. The backend recomputes the total from real product prices, so
// this always charges the correct amount regardless of what's sent here.
export async function createPaymentIntent(items) {
  const res = await apiRequest("/payments/create-intent", {
    method: "POST",
    auth: true,
    body: { items },
  });
  return res.data; // { clientSecret, amount }
}
