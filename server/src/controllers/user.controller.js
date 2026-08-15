const userService = require("../services/user.service");
const { asyncHandler } = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

// GET /api/users — admin only, used by the admin Customers page
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await userService.getAllUsers();
  sendSuccess(res, 200, "Users fetched successfully", users);
});

// POST /api/users — admin only, used by the admin Users page to create
// either another admin account or a plain customer/user account.
const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, phone } = req.body;
  const user = await userService.createUser({ name, email, password, role, phone });
  sendSuccess(res, 201, "User created successfully", user);
});

// DELETE /api/users/:id — admin only
const deleteUser = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.params.id, req.user.id);
  sendSuccess(res, 200, "User deleted successfully", null);
});

module.exports = { getAllUsers, createUser, deleteUser };
