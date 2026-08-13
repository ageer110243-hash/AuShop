// -----------------------------------------------------------------------
// Minimal, dependency-free validation helpers.
// Each validation file (auth, product, etc.) builds on these.
// -----------------------------------------------------------------------
const AppError = require("../utils/AppError");

function isEmpty(value) {
  return value === undefined || value === null || String(value).trim() === "";
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isPositiveNumber(value) {
  return !isNaN(value) && Number(value) >= 0;
}

// Collects all validation errors instead of stopping at the first one,
// so the client can show every problem at once.
function throwIfErrors(errors) {
  if (errors.length > 0) {
    const error = new AppError("Validation failed", 400);
    error.errors = errors;
    throw error;
  }
}

module.exports = { isEmpty, isValidEmail, isPositiveNumber, throwIfErrors };
