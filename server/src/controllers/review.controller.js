const reviewModel = require("../models/review.model");
const productModel = require("../models/product.model");
const AppError = require("../utils/AppError");
const { asyncHandler } = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

// GET /api/reviews/product/:productId
const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await reviewModel.findByProduct(req.params.productId);
  sendSuccess(res, 200, "Reviews fetched successfully", reviews);
});

// POST /api/reviews  { product_id, rating, comment }
const createReview = asyncHandler(async (req, res) => {
  const existing = await reviewModel.findOne(req.user.id, req.body.product_id);
  if (existing) {
    throw new AppError("You have already reviewed this product", 409);
  }

  const review = await reviewModel.create(req.user.id, req.body);
  await productModel.recalculateRating(req.body.product_id); // keep product.rating in sync
  sendSuccess(res, 201, "Review submitted successfully", review);
});

// PUT /api/reviews/:id  { rating, comment } — author only
const updateReview = asyncHandler(async (req, res) => {
  const existing = await reviewModel.findById(req.params.id);
  if (!existing) throw new AppError("Review not found", 404);

  // Only the review's own author (or an admin) can edit it.
  if (existing.user_id !== req.user.id && req.user.role !== "admin") {
    throw new AppError("You can only edit your own reviews", 403);
  }

  const review = await reviewModel.update(req.params.id, req.body);
  await productModel.recalculateRating(review.product_id);
  sendSuccess(res, 200, "Review updated successfully", review);
});

// DELETE /api/reviews/:id — author or admin
const deleteReview = asyncHandler(async (req, res) => {
  const existing = await reviewModel.findById(req.params.id);
  if (!existing) throw new AppError("Review not found", 404);

  if (existing.user_id !== req.user.id && req.user.role !== "admin") {
    throw new AppError("You can only delete your own reviews", 403);
  }

  await reviewModel.remove(req.params.id);
  await productModel.recalculateRating(existing.product_id);
  sendSuccess(res, 200, "Review deleted successfully");
});

// GET /api/reviews/testimonials — public. Real, top-rated customer reviews
// for the homepage testimonials section — not admin-editable content.
const getTestimonials = asyncHandler(async (req, res) => {
  const reviews = await reviewModel.findTopReviews(6);
  sendSuccess(res, 200, "Testimonials fetched successfully", reviews);
});

// GET /api/reviews — admin only. Every review site-wide, for moderation.
const getAllReviews = asyncHandler(async (req, res) => {
  const reviews = await reviewModel.findAll();
  sendSuccess(res, 200, "Reviews fetched successfully", reviews);
});

// PUT /api/reviews/:id/reply  { reply } — admin only
const replyToReview = asyncHandler(async (req, res) => {
  const existing = await reviewModel.findById(req.params.id);
  if (!existing) throw new AppError("Review not found", 404);

  const { reply } = req.body;
  if (!reply || !reply.trim()) throw new AppError("Reply text is required", 400);

  const review = await reviewModel.addReply(req.params.id, reply.trim());
  sendSuccess(res, 200, "Reply posted successfully", review);
});

module.exports = {
  getProductReviews,
  getAllReviews,
  getTestimonials,
  createReview,
  updateReview,
  replyToReview,
  deleteReview,
};
