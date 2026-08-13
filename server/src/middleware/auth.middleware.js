// -----------------------------------------------------------------------
// Authentication & authorization middleware.
//
// `protect`      — requires a valid JWT (any logged-in user: customer or admin)
// `restrictTo`   — requires the logged-in user's role to be in the allowed list
//
// Usage in a routes file:
//   router.post("/", protect, restrictTo("admin"), productController.create);
// -----------------------------------------------------------------------
const { verifyToken } = require("../utils/generateToken");
const AppError = require("../utils/AppError");
const { asyncHandler } = require("../utils/asyncHandler");
const userModel = require("../models/user.model");

const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError("Not authorized — no token provided", 401);
  }

  const token = authHeader.split(" ")[1];

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    throw new AppError("Not authorized — invalid or expired token", 401);
  }

  // Confirm the user still exists (e.g. wasn't deleted after the token was issued)
  const user = await userModel.findById(decoded.id);
  if (!user) {
    throw new AppError("Not authorized — user no longer exists", 401);
  }

  // Attach a safe (password-free) user object to the request for later use
  req.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  next();
});

function restrictTo(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      throw new AppError("You do not have permission to perform this action", 403);
    }
    next();
  };
}

module.exports = { protect, restrictTo };
