const { isEmpty, throwIfErrors } = require("./validators");

function validateCategory(req, res, next) {
  const { name, slug, parent_id } = req.body;
  const errors = [];

  if (isEmpty(name)) errors.push("Category name is required");
  if (isEmpty(slug)) errors.push("Category slug is required");
  else if (!/^[a-z0-9-]+$/.test(slug)) errors.push("Slug can only contain lowercase letters, numbers, and hyphens");

  if (!isEmpty(parent_id) && (!/^\d+$/.test(String(parent_id)) || Number(parent_id) <= 0)) {
    errors.push("Parent category is invalid");
  }

  throwIfErrors(errors);
  next();
}

module.exports = { validateCategory };
