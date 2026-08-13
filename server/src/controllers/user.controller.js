const userService = require("../services/user.service");
const { asyncHandler } = require("../utils/asyncHandler");
const { sendSuccess } = require("../utils/apiResponse");

// GET /api/users — admin only, used by the admin Customers page
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await userService.getAllUsers();
  sendSuccess(res, 200, "Users fetched successfully", users);
});

module.exports = { getAllUsers };
