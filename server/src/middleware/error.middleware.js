// -----------------------------------------------------------------------
// Central error handler — must be registered LAST in app.js (after all
// routes). Every asyncHandler-wrapped controller that throws lands here.
// -----------------------------------------------------------------------
function errorMiddleware(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // MySQL-specific errors get translated into friendlier messages
  if (err.code === "ER_DUP_ENTRY") {
    statusCode = 409;
    message = "A record with these details already exists";
  }
  if (err.code === "ER_NO_REFERENCED_ROW_2" || err.code === "ER_NO_REFERENCED_ROW") {
    statusCode = 400;
    message = "Referenced record does not exist (invalid foreign key)";
  }
  if (err.code === "ER_ROW_IS_REFERENCED_2" || err.code === "ER_ROW_IS_REFERENCED") {
    statusCode = 400;
    message = "Cannot delete — this record is still referenced elsewhere";
  }

  // Log full details on the server for debugging (never sent to the client)
  if (process.env.NODE_ENV !== "test") {
    console.error(`[ERROR] ${req.method} ${req.originalUrl} —`, err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    // Stack trace only in development — never leak internals in production
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
}

// 404 handler — for routes that don't match anything
function notFoundMiddleware(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

module.exports = { errorMiddleware, notFoundMiddleware };
