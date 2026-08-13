const statsService = require("../services/stats.service");
const { asyncHandler } = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

// GET /api/stats — public. Live counts (customers, products, orders,
// average rating) for the storefront's About Us page. No admin editing —
// these numbers come straight from real data and grow on their own.
const getStats = asyncHandler(async (req, res) => {
  const stats = await statsService.getPublicStats();
  sendSuccess(res, 200, "Stats fetched successfully", stats);
});

module.exports = { getStats };
