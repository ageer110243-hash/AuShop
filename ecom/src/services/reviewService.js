import { apiRequest } from "../utils/apiClient";

export async function getProductReviews(productId) {
  const res = await apiRequest(`/reviews/product/${productId}`);
  return res.data;
}

// Real, top-rated customer reviews from across the whole store — powers
// the homepage testimonials section.
export async function getTestimonials() {
  const res = await apiRequest("/reviews/testimonials");
  return res.data;
}

export async function submitReview(productId, rating, comment) {
  const res = await apiRequest("/reviews", {
    method: "POST",
    auth: true,
    body: { product_id: productId, rating, comment },
  });
  return res.data;
}
