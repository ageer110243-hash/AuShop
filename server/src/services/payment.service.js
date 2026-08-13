const { getStripe, isStripeConfigured } = require("../config/stripe");
const { resolveOrderItems } = require("./order.service");
const AppError = require("../utils/AppError");

// Creates a Stripe PaymentIntent for exactly what the cart actually costs
// (computed server-side via the same resolveOrderItems used at order
// creation) — the client never gets to say how much to charge.
async function createPaymentIntent(userId, items) {
  if (!isStripeConfigured()) {
    throw new AppError("Card payments are not set up yet — add STRIPE_SECRET_KEY to the server's .env", 503);
  }

  const { total_amount } = await resolveOrderItems(items);
  if (total_amount <= 0) {
    throw new AppError("Cart total must be greater than zero", 400);
  }

  const stripe = getStripe();
  const intent = await stripe.paymentIntents.create({
    amount: Math.round(total_amount * 100), // Stripe wants the smallest currency unit (cents)
    currency: "usd",
    metadata: { user_id: String(userId) },
    automatic_payment_methods: { enabled: true },
  });

  return { clientSecret: intent.client_secret, amount: total_amount };
}

module.exports = { createPaymentIntent };
