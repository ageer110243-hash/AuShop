const { isEmpty, isValidEmail, throwIfErrors } = require("./validators");

function validateRegister(req, res, next) {
  const { name, email, password } = req.body;
  const errors = [];

  if (isEmpty(name)) errors.push("Name is required");
  if (isEmpty(email)) errors.push("Email is required");
  else if (!isValidEmail(email)) errors.push("Email is not valid");
  if (isEmpty(password)) errors.push("Password is required");
  else if (password.length < 6) errors.push("Password must be at least 6 characters");

  throwIfErrors(errors);
  next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body;
  const errors = [];

  if (isEmpty(email)) errors.push("Email is required");
  if (isEmpty(password)) errors.push("Password is required");

  throwIfErrors(errors);
  next();
}

function validateForgotPassword(req, res, next) {
  const { email } = req.body;
  const errors = [];

  if (isEmpty(email)) errors.push("Email is required");
  else if (!isValidEmail(email)) errors.push("Email is not valid");

  throwIfErrors(errors);
  next();
}

function validateResetPassword(req, res, next) {
  const { token, newPassword } = req.body;
  const errors = [];

  if (isEmpty(token)) errors.push("Reset token is required");
  if (isEmpty(newPassword)) errors.push("New password is required");
  else if (newPassword.length < 6) errors.push("Password must be at least 6 characters");

  throwIfErrors(errors);
  next();
}

module.exports = { validateRegister, validateLogin, validateForgotPassword, validateResetPassword };
