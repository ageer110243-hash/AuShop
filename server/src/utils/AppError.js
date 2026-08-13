// -----------------------------------------------------------------------
// AppError — a normal Error, plus an HTTP status code.
// Throw this anywhere in services/controllers (e.g. `throw new AppError
// ("Product not found", 404)`) and error.middleware.js will use the
// attached statusCode when responding, instead of defaulting to 500.
// -----------------------------------------------------------------------
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true; // marks this as an "expected" error, not a bug
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
