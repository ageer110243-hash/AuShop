const { isEmpty, throwIfErrors } = require("./validators");

function validateOrder(req, res, next) {
  const { items, shipping_address, payment_method, payment_intent_id } = req.body;
  const errors = [];

  if (isEmpty(shipping_address)) errors.push("Shipping address is required");
  if (!Array.isArray(items) || items.length === 0) {
    errors.push("Order must contain at least one item");
  } else {
    items.forEach((item, i) => {
      if (isEmpty(item.product_id)) errors.push(`Item ${i + 1}: product_id is required`);
      if (isEmpty(item.quantity) || Number(item.quantity) <= 0) {
        errors.push(`Item ${i + 1}: quantity must be greater than 0`);
      }
    });
  }

  if (!isEmpty(payment_method) && !["cod", "card"].includes(payment_method)) {
    errors.push("Payment method must be 'cod' or 'card'");
  }
  if (payment_method === "card" && isEmpty(payment_intent_id)) {
    errors.push("Missing payment confirmation for card order");
  }

  throwIfErrors(errors);
  next();
}

module.exports = { validateOrder };
