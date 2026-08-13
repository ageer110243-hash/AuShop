import { loadStripe } from "@stripe/stripe-js";

// loadStripe() is expensive-ish and should only run once — this module is
// imported wherever needed, and the promise is cached automatically.
// If the publishable key isn't set up yet, this resolves to null instead
// of throwing, so the rest of checkout (COD) keeps working.
const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;

export const stripePromise = publishableKey ? loadStripe(publishableKey) : Promise.resolve(null);

export const isStripeConfigured = Boolean(publishableKey);
