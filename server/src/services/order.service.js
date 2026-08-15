const orderModel = require("../models/order.model");
const productModel = require("../models/product.model");
const userModel = require("../models/user.model");
const AppError = require("../utils/AppError");
const { isEmailConfigured, sendOrderStatusEmail } = require("../utils/mailer");

// Sends the status email for an order, but never lets an email failure
// break the order flow itself — if SMTP isn't configured or the send
// fails, we just log it and move on.
async function notifyOrderStatus(order, status) {
  if (!isEmailConfigured()) return;
  try {
    const customer = await userModel.findById(order.user_id);
    if (!customer?.email) return;
    await sendOrderStatusEmail({
      to: customer.email,
      name: customer.name,
      orderId: order.id,
      status,
      totalAmount: order.total_amount,
      items: order.items,
    });
  } catch (err) {
    console.error(`Could not send "${status}" email for order #${order.id}:`, err.message);
  }
}

// Looks up each product fresh from the DB and computes the trusted total —
// we NEVER trust a price sent from the client, since that could be
// tampered with. Shared by createOrder AND the Stripe payment service, so
// a card payment is always created for exactly the same amount an order
// would charge.
async function resolveOrderItems(items) {
  const resolvedItems = [];
  let total_amount = 0;

  for (const item of items) {
    const product = await productModel.findById(item.product_id);
    if (!product) {
      throw new AppError(`Product ${item.product_id} not found`, 404);
    }
    if (product.stock < item.quantity) {
      throw new AppError(`Not enough stock for "${product.name}" (available: ${product.stock})`, 400);
    }

    resolvedItems.push({
      product_id: product.id,
      quantity: item.quantity,
      price: product.price, // server-trusted price at time of order
    });
    total_amount += product.price * item.quantity;
  }

  return { resolvedItems, total_amount: Number(total_amount.toFixed(2)) };
}

async function createOrder(userId, { items, shipping_address, payment_method, payment_intent_id }) {
  const { resolvedItems, total_amount } = await resolveOrderItems(items);

  let paymentStatus = "pending";

  if (payment_method === "card") {
    const { getStripe, isStripeConfigured } = require("../config/stripe");
    if (!isStripeConfigured()) {
      throw new AppError("Card payments are not set up yet — please pay with Cash on Delivery", 503);
    }
    if (!payment_intent_id) {
      throw new AppError("Missing payment confirmation for card order", 400);
    }

    const stripe = getStripe();
    const intent = await stripe.paymentIntents.retrieve(payment_intent_id);

    if (intent.status !== "succeeded") {
      throw new AppError("Payment has not completed yet — please try again", 402);
    }
    // Guard against a tampered/mismatched intent: it must belong to this
    // user and be for exactly the amount this order actually costs.
    if (intent.metadata?.user_id !== String(userId)) {
      throw new AppError("This payment does not belong to your account", 403);
    }
    const expectedCents = Math.round(total_amount * 100);
    if (intent.amount !== expectedCents) {
      throw new AppError("Payment amount does not match the order total", 400);
    }

    paymentStatus = "paid";
  }

  const order = await orderModel.create(userId, {
    items: resolvedItems,
    shipping_address,
    total_amount,
    payment_method: payment_method === "card" ? "card" : "cod",
    payment_status: paymentStatus,
    stripe_payment_intent_id: payment_method === "card" ? payment_intent_id : null,
  });

  // Fire-and-forget: the customer gets a distinct "order received" email
  // the moment they place an order (order.status starts out as "pending").
  notifyOrderStatus(order, order.status);

  return order;
}

async function getUserOrders(userId) {
  return orderModel.findByUser(userId);
}

async function getOrderById(orderId, requestingUser) {
  const order = await orderModel.findById(orderId);
  if (!order) throw new AppError("Order not found", 404);

  // Customers can only view their own orders; admins can view any order.
  if (requestingUser.role !== "admin" && order.user_id !== requestingUser.id) {
    throw new AppError("You do not have permission to view this order", 403);
  }
  return order;
}

async function getAllOrders() {
  return orderModel.findAll();
}

const VALID_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];

async function updateOrderStatus(orderId, status) {
  if (!VALID_STATUSES.includes(status)) {
    throw new AppError(`Status must be one of: ${VALID_STATUSES.join(", ")}`, 400);
  }
  const existing = await orderModel.findById(orderId);
  if (!existing) throw new AppError("Order not found", 404);

  const updated = await orderModel.updateStatus(orderId, status);

  // Fire-and-forget: a fresh, status-specific email every time the order
  // moves to a new status (processing/shipped/delivered/cancelled etc).
  notifyOrderStatus(updated, status);

  return updated;
}

module.exports = { resolveOrderItems, createOrder, getUserOrders, getOrderById, getAllOrders, updateOrderStatus };
