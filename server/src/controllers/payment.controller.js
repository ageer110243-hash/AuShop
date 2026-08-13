const paymentService = require("../services/payment.service");
const { asyncHandler } = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

// POST /api/payments/create-intent — logged-in customer, right before
// paying by card at checkout. { items: [{ product_id, quantity }, ...] }
const createIntent = asyncHandler(async (req, res) => {
  const { items } = req.body;
  const result = await paymentService.createPaymentIntent(req.user.id, items);
  sendSuccess(res, 200, "Payment intent created", result);
});

module.exports = { createIntent };
