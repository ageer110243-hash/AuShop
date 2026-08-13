// -----------------------------------------------------------------------
// Standardized API response shape. Using the same helper everywhere
// means the frontend can always expect:
//   Success: { success: true, message, data }
//   Error:   { success: false, message, errors? }
// -----------------------------------------------------------------------

function sendSuccess(res, statusCode, message, data = null) {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

function sendError(res, statusCode, message, errors = null) {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}

module.exports = { sendSuccess, sendError };
