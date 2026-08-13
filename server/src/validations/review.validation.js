const { isEmpty, throwIfErrors } = require("./validators");

function validateReview(req, res, next) {
  const { product_id, rating } = req.body;
  const errors = [];

  if (isEmpty(product_id)) errors.push("product_id is required");
  if (isEmpty(rating)) errors.push("Rating is required");
  else if (Number(rating) < 1 || Number(rating) > 5) errors.push("Rating must be between 1 and 5");

  throwIfErrors(errors);
  next();
}

module.exports = { validateReview };
