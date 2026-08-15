const { isEmpty, isValidEmail, throwIfErrors } = require("./validators");

function validateCreateUser(req, res, next) {
  const { name, email, password, role } = req.body;
  const errors = [];

  if (isEmpty(name)) errors.push("Name is required");
  if (isEmpty(email)) errors.push("Email is required");
  else if (!isValidEmail(email)) errors.push("Email is not valid");
  if (isEmpty(password)) errors.push("Password is required");
  else if (password.length < 6) errors.push("Password must be at least 6 characters");
  if (role && !["admin", "customer"].includes(role)) errors.push("Role must be either 'admin' or 'customer'");

  throwIfErrors(errors);
  next();
}

module.exports = { validateCreateUser };
