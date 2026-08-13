const express = require("express");
const router = express.Router();

const reviewController = require("../controllers/review.controller");
const { protect, restrictTo } = require("../middleware/auth.middleware");
const { validateReview } = require("../validations/review.validation");

router.get("/product/:productId", reviewController.getProductReviews); // public
router.get("/testimonials", reviewController.getTestimonials); // public

router.get("/", protect, restrictTo("admin"), reviewController.getAllReviews);
router.post("/", protect, validateReview, reviewController.createReview);
router.put("/:id/reply", protect, restrictTo("admin"), reviewController.replyToReview);
router.put("/:id", protect, reviewController.updateReview);
router.delete("/:id", protect, reviewController.deleteReview);

module.exports = router;
