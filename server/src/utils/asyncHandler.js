// -----------------------------------------------------------------------
// asyncHandler — wraps an async controller function so we never have to
// write try/catch in every single controller. Any error thrown (or any
// rejected Promise) inside the wrapped function is automatically passed
// to Express's `next(err)`, which our error.middleware.js then handles.
// -----------------------------------------------------------------------
function asyncHandler(fn) {
  return function (req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = { asyncHandler };
