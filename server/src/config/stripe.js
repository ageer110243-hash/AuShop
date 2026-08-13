// -----------------------------------------------------------------------
// Stripe client — used for card payments at checkout.
//
// STRIPE_SECRET_KEY must be set in .env (test key looks like
// sk_test_...). Until it's set, `isStripeConfigured()` returns false and
// the payment routes respond with a clear error instead of crashing, so
// the rest of the app (COD orders, everything else) keeps working.
// -----------------------------------------------------------------------
const Stripe = require("stripe");

function isStripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

let stripeClient = null;
function getStripe() {
  if (!isStripeConfigured()) return null;
  if (!stripeClient) stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY);
  return stripeClient;
}

module.exports = { getStripe, isStripeConfigured };
