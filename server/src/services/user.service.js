const userModel = require("../models/user.model");

// Admin-only: list every registered account (customers + admins).
// The frontend filters to role === "customer" for the Customers page.
async function getAllUsers() {
  return userModel.findAll();
}

module.exports = { getAllUsers };
