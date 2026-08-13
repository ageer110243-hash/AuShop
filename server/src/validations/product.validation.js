const { isEmpty, isPositiveNumber, throwIfErrors } = require("./validators");

function validateProduct(req, res, next) {
  const { name, price, category_id, stock } = req.body;
  const errors = [];

  if (isEmpty(name)) errors.push("Product name is required");
  if (isEmpty(price)) errors.push("Price is required");
  else if (!isPositiveNumber(price)) errors.push("Price must be a positive number");
  if (isEmpty(category_id)) errors.push("Category is required");
  if (stock !== undefined && !isPositiveNumber(stock)) errors.push("Stock must be a positive number");

  throwIfErrors(errors);
  next();
}

module.exports = { validateProduct };
